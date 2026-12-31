# Reinier, de bijlveteraan (elite)

`REI`, `REI_DATA`, `reinieren`, `makeReinier`, `updateReinier`, `hitReinier`, `reiTeken`, `reiOpen`, `reiStart`. Reinier is
een codenaam: in het spel heet hij **Rainibe, War Veteran** (Tom, 28-12-2026), kort Rainibe, nooit Reinier. Een elite-vijand (regel 12: geen baas): een oudere bandiet met grijze baard, crème tulband, groene mantel en
een bijl met lange steel. In de sandbox (rij **Rainibe (elite)**, met **AI uit**) en in Test Lab, Elite tests, Rainibe,
**Rainibe: Test 1** (`REI_1`).

## Spelen met de kit van Co-op

Spelen (of dubbelklik op het kaartje) start de map van Reinier zoals The Clay City: als solo Co-op episode (reeks `r` in
`MPC_EPS`, `reiSpeel`, `kleiCoopStart(i, 'r')`, `pvp.rei`). De kit van Co-op (stof in de ogen
met de speer, de grondklap met de stokken, een speer op de rug). Eerst het keuzescherm: Spear, Sticks of Torch,
en Lives of Invulnerable (`duoKeuze.onst`, in het level als `onsterfelijk`). Geen winkel en geen moeilijkheid. Escape en
het eindscherm brengen je terug naar de kaartjes van Reinier (`kleiCoopStop`).

## Het gevecht

- **Rust, ren, rem**: binnen `REI.zicht` rent hij op je af (de ren-clip, `REI.renV`), binnen `REI.remAf` remt hij (de
  stop-clip, die eindigt in de tell met de bijl hoog) en schuift `REI.remDuw` door.
- **Drie aanvallen** uit een knikkerzak (`reiTrek`, trekken zonder terugleggen): kap, kap, schijn, draai, draai. De lengte
  van de tell komt ook uit een zak (0,12, 0,28 of 0,5 s). Na een aanval pakt hij 2 van de 3 keer meteen door (`kettingZak`,
  `REI.ketting`): nauwelijks een adempauze.
  - **Uitvalskap** (`reiKap`, set `uit`): grote stap naar voren en de bijl diep in de grond op frame 13 (`reiKapRaak`, `reiInslagFx`: een
    zware dreun, een stofwolk met de deeltjes van Nyundo, gruis, kluiten aarde en stof dat nog even uit de kuil walmt). Kost
    `REI.kapSchade` (2) levens. De stap loopt vlot (frames 1 tot 10 op 22 tot 28 fps, met een veeg: `reiVeeg` tekent het
    vorige beeld vaag erachter bij 12 en 13, en in de zwaai bij 22 tot 26), de bijl zit nog maar ruim een halve seconde vast
    en lostrekken en terug gaan op 16 tot 22 fps (eerder stond hij bijna 2 s stil). De schaduw glijdt mee (`reiLijfDX`). Ontwijken: wegrollen. Daarna zit de bijl vast en trekt hij hem los.
  - **Schijnkap** (`reiSchijn`, set `feint`): een ruk naar voren; rolt of springt Amir dan al (`reiAmirWeg`), dan draait hij
    zijn rug naar de camera en wacht (`houd`) tot je landt, draait terug en doet de echte uitvalskap.
  - **Draaizwaai** (`reiDraai`, set `draai`): hij draait in met zijn rug naar de camera, bijl horizontaal, stap, en een vlakke
    zwaai op heuphoogte (frame 24, `reiZwaaiRaak`, met een wit veegspoor) die doordraait tot zijn borst naar de camera staat.
    Ontwijken: springen (raakt tot `REI.zwaaiHoog`). Daarna draait hij terug met de bijl op de schouder.
    Na de klap op d24 draait hij een volle cirkel door (set `draai360`, v0 tot v20, Grok-lus die begint en eindigt op d24,
    met de nieuwe bijl gebakken uit de Animeer tool): langs voor, rechts (achter hem) en zijn rug weer naar voren, dan weer
    d24 en verder. Op v7 (`REI.rondRaak`) slaat de bijl achter hem langs: het tweede raakmoment, `reiZwaaiRaak(s, true)`,
    met het bereik uit de rand van v7. Tempo `REI.rondDuur` (1/32 s per beeld, de lus 0,66 s), zwiep op `REI.rondZwoesj`.
    Werkwijze en lessen: `claude/reinier_v1_draai360.md` in het project.
- **Het strafvenster** (`reiOpen`): als de bijl vastzit (uit 14 tot 18) en als hij na de zwaai open staat (draai 29 tot 37).
  Alleen de eerste treffer telt dan `REI.strafSchade` (2), met de crit-flits (`strafGehad`); de rest gewoon. Met de vakjes (H) wordt zijn vak geel.
- **Hij leest je**: geraakt in zijn rem of tell kapt hij meteen (`reiStart(s, 'snel')`); sta je `REI.achterTijd` achter
  hem (binnen `REI.achterAf`), dan draait hij om en kapt.
- **Geraakt** (zonder de gok, zie het plan hieronder): alleen de eerste klap na een rustmoment laat hem wankelen (set `hit`); daarna slaat hij binnen `REI.wankelKoel` (4 s)
  op een treffer in zijn klaarstand of ren meteen terug met een snelle kap. In een aanval onderbreekt een treffer de aanval niet.
- **Dood**: bijl omlaag, leunen, door de knieën, opgekruld voorover met de bijl plat ernaast; hij blijft `REI.doodLig` s
  liggen en vaagt dan weg. Tijdelijk: hij krijgt later een andere doodscène.
  De sterfbeelden (x3 tot x19) staan op zijn voeten, knieën en knielend lijf, niet op het bijlblad: de bijl ligt
  voor hem en zakt dus iets onder de grondlijn (30-11-2026; eerder zweefde hij liggend zo'n 25 spritepixels boven de grond).
- **Leven**: `REI.hp` 14, met de health-balk. Geraakt spat er bloed naar Amir toe (`reiBloed`, druppels die op de grond
  blijven liggen), na een treffer 0,42 s onkwetsbaar.
- **Geluid** (`reiGeluid`): de bijl heeft eigen geluiden uit ElevenLabs Sound Effects (29-11-2026, steeds de eerste
  generatie, v3, 1,0 s, begin en eind getrimd, piek op -1 dB): `bijl_zwaai` als de bijl neerkomt, `bijl_grond` bij de
  inslag, `bijl_raak` als hij Amir echt raakt (alleen als `invuln` oploopt, dus niet op een blok of rol). Zijn stem
  is ook eigen (ElevenLabs, eerste generatie, een oude zware krijger met een rauwe stem): `rei_kreun` (inspanning) bij 2 van
  de 3 zwaaien (`kreunZak`), `rei_grom` (lage dreigende grom) bij 1 op 3 tells, `rei_pijn` (korte boze kreun) geraakt,
  `rei_dood` (laatste zware zucht) dood. Volumes in `REI.vol`.
- **Art opgefrist** (29-11-2026): Reinier was doffer dan Amir en de bandiet (verzadiging 0,31 tegen 0,47). Alle frames
  kregen kleur x1,18, contrast x1,12, een unsharp mask en een donkere rand van 2 px langs het silhouet (niet `hoop.png`).
- **Opgeschoond** (01-12-2026, `tools/rei_opfris.py`): Tom vond hem nog dof. Uit twee proeven koos hij optie 1: zijn
  ontwerp blijft, maar het kleed is overal crème (de kleur van de tulband; in de klaarstand, de kap en andere sets was het
  grijslila, in de draaizwaai al crème), de grote groene vlakken van de jas zijn iets voller en lichter, de lichten zijn
  opgetild met iets meer contrast, en er zit een unsharp mask en een donkere contour van 2 px op, zoals bij Amir en de
  bandiet. De bijl (staal, bot, groene wikkels en ranken) houdt zijn kleur en wordt niet verscherpt: de groene gloed komt
  los in de code. Het kleed gaat per gebied (een zone rond het lila, gesloten en verbreed), niet per pixel, anders bleven
  er roze vlekjes staan. De frames van ervoor staan in `enemies/reinier/bron/`; het script schrijft altijd vanuit daar, dus
  opnieuw draaien frist niet dubbel op. Een nieuw of vervangen frame gaat in `bron/`, dan dit script.
  `tools/rei_gloed.py` zoekt de bijl in `bron/` (dezelfde bijl op dezelfde plek, zonder contour en scherpte): op de
  opgeschoonde frames vond SIFT hem in 16 frames niet meer terug. Volgorde na een nieuw frame: `rei_opfris.py`, dan
  `rei_gloed.py`.

## De huid gelijk (03-12-2026)

Tom zag de huidskleur verschillen tussen de sets: ze komen uit verschillende Grok-clips. Gemeten (mediaan tint,
verzadiging, helderheid van de huid in `bron/`): idle, loop, geraakt, kap en dood roodbruin (tint 0,033), draai, schijnkap,
stop en uitvalskap iets geler (0,05), ren en de volle draai geel en donker (0,065, helderheid 0,38 tegen 0,455).
`tools/rei_opfris.py` trekt nu per frame de huid naar die van de vechtidle (`HUID`), met een zacht masker op roodbruin
(niet het donkerrode hout van de bijl; de bijl krijgt toch zijn oorspronkelijke kleur terug). Daarna is alles binnen
`dichtVanaf` (2,5 px) van de rand dicht, wat het half doorzichtige kleed van u17 tot u30 oplost. Het script werkt vanuit
`bron/`, dus opnieuw draaien corrigeert niet dubbel. De gloed (`rei_gloed.py`) leest `bron/` en verandert niet mee.

## Hijgen na de draaizwaai (03-12-2026)

Tom vond het gezicht recht naar de camera (d28 tot d37, met de stop van 0,25 s op d32) niet mooi, en wilde geen stil
beeld in het strafvenster (regel 19). Nu: na de volle draai (v20, het eind van `draai360`) hijgt hij een keer zwaar,
voorover, de bijl hangend achter zich (set `hijg`, w0 tot w35, samen `REI.hijg.duur` 0,9 s), en vloeit dan over in de
klaarstand uitR met de vechtidle. Het strafvenster (`reiOpen`) ligt op het hijgen; de frontframes d25 tot d58 vallen weg.

- **Beelden**: de Grok-lus uit `bron/hijg/hijg_lus/` (zie `LEESMIJ.md` daar) gaat door `tools/rei_hijg.py`: de groene
  bijl eruit, de echte tandenknots erin langs de lijn van de steel, verkleind (`SCHAAL` 0,62) en op een canvas met de
  voeten onder die van v20. Het schrijft `hijg` en `hijgDisp` (hoever het anker na het hijgen opschuift, zodat uitR op
  dezelfde plek staat) in `reinier.json`. Daarna `rei_opfris.py`, `rei_speer_anker.py`, `rei_gloed.py`, manifest.
- **Code**: `REI.hijg` (`aan`, `duur`, `meng` de overvloei in en uit, `a` hoe sterk de borst rijst), in `reiDraai` de
  reeks, `reiLijfDX` en het eind van de reeks in `updateReinier` (`hijgDisp`, geen kettingzak na het hijgen), het
  geluid `rei_hijg_kort.mp3` (de eerste ademstoot van `rei_hijg_sync`, sneller) via `reiZeg('hijg')` op w0.
- **Sandbox**: in de rij van Reinier de knop **Pant** (aan of uit), uit is het oude eind met het gezicht naar de camera.

Nog open: de 180-variant (halve draai, gespiegeld eindigen; met een knikkerzak tussen 360 en 180), en een
overbruggingsclip uit Grok van de hijgpose naar u30, zodat de uitgang een beweging is in plaats van een overvloei.

## Vloeiender (30-11-2026)

Tom vond dat hij naast de bandiet en de schildman iets miste. Zonder nieuwe art, alleen code (`REI.vloeiend`, in de sandbox
de knop **Smooth** in de rij van Reinier om aan en uit te vergelijken):

- **Alle beelden** (`reiVol`, in `reiStart`): de reeksen sloegen in de snelle stukken beelden over (`reiElk(..., 2)` en
  `3`). Die tussenbeelden komen terug en de duur wordt verdeeld, dus het ritme blijft tot op de milliseconde gelijk. Een stop
  (langer dan `REI.vulTot`) blijft een stop en een vlag blijft op het eerste beeld. Kap 44 naar 78 beelden, draai 35 naar 53,
  schijnkap 73 naar 122. De veeg (`reiVeeg`) neemt bij de kap nu het vorige beeld uit de reeks.
- **Overvloeien** (`reiMengZet`, `reiClip`): bij een wissel van clip (ren, rem, aanval, klaar, wankel, dood) of van
  kijkrichting staat het vorige beeld `REI.meng` s vervagend achter het nieuwe, op zijn oude plek, zodat de knip tussen de
  Grok-opnames een beweging wordt.
- **Ademen** (`REI.adem`): waar hij geen idle-clip heeft (de klaarstand na de draaizwaai, `draaiR`) rijst en zakt hij een
  tikje vanaf zijn voeten, in plaats van op een bevroren beeld te staan.
- **Inzakken in een stop** (`REI.zak`): in een stop van de aanval (de tell, de inslag) zakt hij even in de houding.

Nog open, met nieuwe art: een loop op hoger tempo (nu 14 beelden op 12, de bandiet loopt op 24), en een opmerk-moment zoals de look en spot van de bandiet. De gaten die als stop bedoeld
zijn (draai 32 naar 38 na de stop van 0,25 s) zijn niet gevuld.

## De ren (set run, 30-11-2026)

De oude ren (r0 tot r10, 11 beelden op 17 fps) oogde schokkerig naast de bandiet en is vervangen door `q0` tot `q19`: een zware
draf uit een Grok-clip (Loop-modus vanaf r3 met de bijl groen, daarna als staal en hout ingekleurd). Grok levert 24 unieke beelden
per seconde, verdubbeld naar 30, dus van de 25 posities per pas ontbreekt elke vijfde: het beeld voor zo'n gat staat twee posities
(`D.runTicks`, [2,1,1,1] vijf keer). `REI.renPos` (46 posities per seconde) volgt uit de voet op de grond (~15 spritepixels per
positie) en `REI.renV`, zo glijden zijn voeten niet; een pas duurt 0,54 s. Zelfde canvas als r3 (beeld 0 valt erop, IoU 0,97).
Tussenbeelden met optical flow gaven dubbele voeten en zijn niet gebruikt. Hoe en de lessen: het projectdocument `reinier_v1_ren.md`.

## De vechtidle (set idle, 30-11-2026)

In rust en in de klaarstand `uitR` (na de uitvalskap, de wankel en aan het begin) speelt de vechtidle: `i0` tot `i31`
op `REI.idleFps` (12), een lus van 2,67 s. Hij staat even stil, ademt zwaar uit (schouders en bijl zakken mee, de knieen
geven iets), komt terug en staat weer stil. Beeld 0 valt samen met `uitR` (IoU 0,966) en de klok (`s.idleT`) begint bij 0
zodra hij in die stand komt (`reiIdle`), dus de overgang uit een aanval is naadloos. Na de draaizwaai (`draaiR`) staat hij
anders; daar blijft het ademen van `REI.adem`.

In een gevecht staat hij maar kort in de klaarstand (`REI.klaar`, 0,16 s) en in rust ziet hij je al van buiten beeld,
dus het meest zie je de idle in de sandbox met **AI uit**.

Gemaakt met Grok: u30 1,8x op magenta, eerst een edit met de bijl fel groen (post 7c3b72d8), dan een video in de
Loop-modus (post ed848a70). Uitgelijnd op u30 (schaal 0,795), de groene bijl per beeld vervangen door de bijl uit u30
(draaiing en verschuiving gezocht op het groene masker), en de kleuren met een kwantielcurve gelijkgetrokken met u30.
Canvas 300x460 (u30 plus 40 erboven en 30 rechts, de bijl komt hoger). Hoe en de lessen: het projectdocument
`reinier_v1_vechtidle.md`.

## Maat en sprites

- 12 procent groter dan een bandiet (`REI.hShare` = `BAN_H_SHARE` maal 1,12).
- `enemies/reinier/reinier.json` en de webp's komen uit de speelbare proef (Grok-clips, gekeyd en uitgelijnd op tulband en
  voeten). Per frame staat de onderkant van de voeten precies op de grondlijn (dy in de json, het blad van de bijl telt niet
  mee); alleen de zweefframes van de ren staan erboven. Alles staat in spritepixels: proefpixels maal `K` (2,2); `fig` is de hoogte van tulband tot voeten. De gedrags-
  getallen in `REI` zijn proefpixels (`reiP`), de json-waarden spritepixels (`reiScale`).
- Sets: `idle` (de vechtidle), `run` (q0 tot q19, met `runTicks`), `loop`, `stop`, `feint`, `uit` (uitvalskap met lostrekken), `draai` (0 tot 23 de aanloop, 24 tot 58 de volledige
  zwaai en het terugdraaien), `hit`, `dood`. Root motion zit in de sprites; na een aanval schuift het anker (`uitDisp`,
  `draaiDisp`) en kiest hij de klaarstand van die clip (`uitR`, `draaiR`). In de json staan `uitR` en `draaiR` nog op het anker
  van voor de aanval; `reiLaad` trekt er `uitDisp` en `draaiDisp` van af, anders sprong hij na de draaizwaai een halve
  lijfbreedte naar voren en bij de volgende clip terug (01-12-2026).
- Het ontwerp en hoe de clips gemaakt zijn: het projectdocument `bijlveteraan_ontwerp.md`.

## Eén maat (29-11-2026)

De sets kwamen uit verschillende Grok-clips en verschilden in grootte: de tell-houdingen (stop, schijnkap, draaizwaai,
het begin van de uitvalskap) waren zo'n 0,88 van de klaarstand (geraakt, dood, ruk, loop, ren). Gemeten op de sandalen
(template uit `h13`, schaal en hoek gezocht). Alles staat nu op de maat van de klaarstand: stop, feint en draai x1,13,
de uitvalskap u0 tot u4 x1,11 en tijdens de uithaal (u5 tot u10) geleidelijk naar x1,0. De posities van de draaizwaai
in de json (`draaiHX`, `draaiBlade`, `draaiY`, `draaiDisp`, `draaiR`) zijn meegeschaald. Een nieuwe set meet je eerst
tegen `h13` voor hij erin gaat.

## De loop (set loop)

Op middenafstand rent hij niet maar stapt hij dreigend op je af, de bijl op de schouder (`loop`, l0 tot l13): in rust
als hij je binnen `REI.loopAf` (600 proefpixels) ziet, en na een aanval als je buiten zijn bereik staat. Binnen
`aanvalAf` begint hij zijn aanval; loop je verder weg dan 1,3 maal `loopAf`, dan gaat hij weer rennen. Geraakt in de
loop wankelt hij, net als in de ren. `loopV` 69 proefpixels per seconde bij `loopFps` 12: zo glijden zijn voeten niet
(gemeten aan de voet die op de grond staat).

Gemaakt (29-11-2026): Grok-clip vanaf de klaarstand met de groene bijl (werkmap `ruk/eind_groen.png`, post 85924609), op
de plek lopend met een meebewegende camera; een volledige pas van 2,25 tot 3,46 s, om het andere beeld. De groene bijl
is vervangen door de echte bijl uit `ruk/eind.png` (per frame verschoven tot het groene masker past), geschaald als de
ruk-set (426/504), de tulband recht boven het anker zoals bij de ren, en opgefrist als de rest.

## De bijl lostrekken (set ruk)

Na de uitvalskap speelt de set `ruk` (k00 tot k79, Grok-clip met start uit 14 en eind uitR, de bijl groen gemaakt en
daarna als staal en hout ingekleurd; de maskers van de groene bijl staan in de werkmap, om de bijl later te vervangen).
Hij trekt zijn achterste voet bij, rukt twee keer gehurkt, komt overeind en rukt nog eens, de bijl schiet los en gaat
op de schouder. Vlaggen in `reiKap`: `ruk` (een ruk: lijf even naar achter, stof, gruis, kraak) en `los` (aarde
vliegt op). Het strafvenster is `ruk` 0 tot 48. Het blad zit in een hoop aarde (`enemies/reinier/hoop.png`, Grok,
`REI.hoop`, `reiHoopTeken`), die na de klap ligt en na `blijf` seconden vervaagt.
Slaat hij in een houten brug, dan breekt daar een plank in plaats van die hoop (`BRUG_PLANK`, zie "De brekende plank" in
`notities/water.md`).

In k52 tot k55 mist (een deel van) zijn voorste been; dat zat verstopt achter de hoop aarde. In `reinier.json` staan daar
sinds 31-12-2026 k51 (twee keer) en k56 (twee keer). De losse beelden liggen er nog, het spel laadt ze niet.

## Plan: eerlijk raken, de gok en Co-op (30-11-2026)

Afgesproken met Tom. Het idee: je kunt hem een keer raken; omdat hij onregelmatig aanvalt kun je soms twee keer raken,
maar is zijn antwoord snel of midden, dan raakt hij je daarna. Je neemt een gok. In Co-op moet hij van meerdere kanten
aan te pakken zijn. Volgorde, elk punt met een sandboxknop om oud en nieuw te vergelijken en in Rainibe: Test 1:

1. **De gok.** Waarom het oneerlijk voelde: na een treffer was hij 0,42 s onkwetsbaar (`s.inv`), en een klap in die tijd
   ging er zonder iets doorheen (ook een geworpen speer). Dat gaat eruit: elke klap die raakt telt. Na treffer 1 trekt hij
   zijn antwoord uit een knikkerzak (snel, midden, traag); een tweede klap telt wel, maar bij snel en midden raakt zijn
   uithaal je. Onkwetsbaarheid, als die er nog is, per speler (in Co-op blokkeerde de klap van de een die van de ander).
   **Gebouwd** (`REI.gok`, sandboxknop **Gamble**): onkwetsbaar nog 0,1 s (`gok.inv`, alleen tegen een dubbele telling).
   Een klap in zijn klaarstand, loop, ren of rust laat hem wankelen en trekt uit `gokZak` wanneer hij terugkapt:
   `gok.na` 0,12, 0,3 of 0,75 s na de klap, dan een kap met een korte tell (inslag zo'n 0,45 s later). Een tweede klap telt
   mee maar stelt het niet uit, en valt hij in die tell, dan slaat hij meteen (zoals al gold). Ben je verder weg dan
   `aanvalAf` maal `gok.af`, dan kapt hij niet in het niets maar gaat hij je achterna. De oude `wankelKoel` geldt alleen
   met Gamble uit. Per speler komt met Co-op. Reinier zit sinds 01-12-2026 als optie in Co-op Survival (zie "Reinier in Survival" in `notities/multiplayer.md`).
   **Gat dicht (01-12-2026):** de terugkap raakte alleen de strook van zo'n 95 proefpixels voor hem tot voorbij het blad
   (`reiKapRaak`, `bij` lag bij `body[0] + uitDisp`). Wie tegen hem aan stond kon eindeloos blijven slaan: elke kap van de
   gok ging over hem heen. Nu loopt de strook vanaf `lijfHalf` achter zijn anker tot het blad, dus dichtbij blijven staan
   kost twee levens; in zijn rug (verder dan `lijfHalf`) blijft vrij.
   **Dazed (01-12-2026, `DAZED`, sandboxknop **Dazed**):** raakt zijn uitvalskap of zijn draaizwaai, dan slaat hij Amir
   `cellen` (4,5) Maker-cellen terug met stof bij de inslag en een sliert langs de grond, en staat Amir `duur` (1,6 s)
   versuft: zijn gewone idle, licht verkleurd (`DAZED.filter`, zonder knipperen), met "Dazed" en drie sterretjes boven
   zijn hoofd. In die tijd staat hij vast (`dazedVast` in `amirVast`). Geen stunlock: hij is onkwetsbaar tot `vrij`
   (0,3 s) na het versuft zijn. In de lucht geraakt: alleen de terugslag. Uit is de oude kleine terugslag. Eerst zat hij
   0,9 s op een knie (beelden uit de val, `NEER`); Tom wilde liever de idle, verder weg en langer.
   `dazedStart(fromLeft)` is algemeen; nu roepen `reiKapRaak` en `reiZwaaiRaak` hem aan.
2. **Zijn rug.** Solo: een getimede rol langs hem heen en dan zijn rug; de speer telt daar dubbel, met de stokken
   wankelt hij bij de tweede klap.
   **Gebouwd** (`REI.rug`, sandboxknop **Back**, `hitReinier(s, soort)` met soort `steek`, `stok`, `worp` of `zwaai`):
   in zijn rug (Amir aan de kant waar hij niet naar kijkt) telt een steek of worp `rug.speer` (2), met de crit-flits en het getal ×2 boven zijn hoofd (`schadeGetal`); het
   strafvenster telt niet nog eens bovenop. Met de stokken telt elke klap 1, en een tweede klap in zijn rug binnen
   `rug.stokTussen` (1 s) laat hem wankelen met een traag antwoord (`gok.na.traag`). Een eerste klap in zijn rug draait
   hem niet meteen om: dat doet hij pas als hij terugkapt, zodat de tweede klap ook in zijn rug valt. In een aanval
   (de bijl vast) wankelt hij er niet van, de klappen tellen wel. Rol je door zijn kap of zwaai terwijl die raakt (binnen
   het bereik plus een marge), dan is hij je kwijt (`s.kwijt`, `rug.kwijt` 2,4 s na de kap, want hij trekt eerst nog
   zijn bijl los, en 1,4 s na de zwaai): zo lang draait hij pas om na `achterTijdKwijt` (1 s) achter hem in plaats van
   `achterTijd` (0,3 s). Daarna haalt hij snel uit zoals altijd.
   Verschoven naar stap 3, omdat het de speer die blijft steken nodig heeft: een speer in zijn rug maakt hem 3 s razend
   (wie dan dichtbij komt krijgt de rondslag; wegrollen of springen helpt), daarna trekt E de speer eruit: 2,5 schade, een
   flinke bloedspat en 4 s trager.
3. **De speer in zijn lijf.** Een geworpen speer blijft steken (de tekening van `BAV_VALSPEER`; die is per beeld van de
   baviaan ingemeten, voor Reinier moet het per set of met een vast punt op het lijf). Ook de speer in zijn rug uit stap 2
   (3 s razend, E trekken). Van voren en niemand
   dichtbij: hij rukt hem eruit en gooit hem voor zich neer (eigen animatie, later); wel iemand dichtbij: gewone schade,
   de speer valt neer met wat bloed. Zolang hij erin zit: bloedspoor, trager, dreigend kijken en de roep
   "COME THEN! I'VE SEEN A THOUSAND BATTLES!". Trager stapelt niet, een tweede speer zet de klok terug.
   **Gebouwd** (`REI.speer`, sandboxknop **Spear in body**, `reiSpeerVast`, `reiSpeerUit`, `reiSpeerStap`, `reiSpeerTeken`):
   - Waar hij zit: per frame een ingang van voren en een in zijn rug op borsthoogte, in `reinier.json` onder `speer`
     ([voor-x, rug-x, y] in spritepixels van het frame), uit `tools/rei_speer_anker.py` (het midden van de tulband, het
     zwaartepunt van het silhouet, de borst op 0,62 daartussen, en op die rij de rand van het lijf, hooguit 48 pixels van de
     borst zodat een arm of de bijlsteel niet meetelt). Alle sets behalve de dood (sterft hij, dan valt de speer eruit).
     Getekend met `lijfSpeerCanvas`, het stuk uit `bavSpeerTeken` dat nu de baviaan en Reinier delen: de punt `diep` (0,32)
     in hem, wat voorbij de ingang over zijn lijf valt gaat eraf. Hoek `hoek` -8 van voren, `hoekRug` -16 in de rug.
   - Wanneer: een worp in zijn rug blijft altijd steken; van voren alleen als Amir verder weg staat dan `dichtbij` (330
     proefpixels). Dichterbij: gewone schade, de speer valt neer met een extra spatje bloed (zoals eerst). Zit er al een in,
     dan valt de nieuwe gewoon, maar de klok van trager gaat terug.
   - Zolang hij erin zit (`s.speerIn`): de speer is niet in de wereld (jav is weg), een bloedspoor (elke `drup` 0,1 s een
     druppel uit de wond die 6 s blijft liggen), trager (`traag` 0,72 op alles van hem: lopen, rennen, aanvallen), en de roep
     (`REI.roep`) als tekst boven zijn hoofd, 2,6 s, met zijn pijnkreun, hooguit eens per `roepKoel` 6 s.
   - Van voren en niemand dichtbij: hij wankelt (de gok), blijft dan staan en kijkt je aan (de vechtidle, naar Amir toe), en
     na `zelf` 1,8 s (traag: zo'n 2,5 s) trekt hij hem eruit en gooit hem 110 proefpixels voor zich neer, als losse speer
     (`eigenSpeerLos`). Kom je binnen zijn bereik, dan valt hij gewoon aan en trekt hij hem pas na die aanval.
   - In zijn rug (dubbele schade uit stap 2): geen wankel maar hij draait zich om en is `raz` 3 s razend: wie binnen
     `aanvalAf` maal `razAf` (1,25) komt krijgt meteen de draaizwaai met een tell van 0,06 s (`reiStart(s, 'woede')`, springen
     of wegrollen). Daarna staat hij `moe` 1,6 s op adem te komen: hij draait niet om (en `s.kwijt`), alleen wie voor hem in
     bereik staat krijgt een aanval. Dat is het raam om achter hem te komen; ook als zijn bijl vastzit (`reiOpen`) kan het.
   - E vasthouden achter hem (binnen `trekAf` 190 van zijn lijf, op zijn hoogte, een E met een ring boven zijn rug,
     `reiSpeerTrek`, `reiTrekKan`): hij staat stil en de speer schuift eruit, na `trek` 0,5 s is hij los: `trekSchade` 2,5 (tot 31-12-2026 2) met het getal boven zijn hoofd,
     een flinke spat met de crit-flits, nog `traagNa` 4 s trager, hij wankelt met een traag antwoord, en de speer is weer van
     Amir (hand leeg: in je hand; anders op je rug; rug vol: los naast hem). E te vroeg los of weglopen: hij zit er nog in.
   - De soort blijft van jou (02-12-2026): een speer in zijn lijf, een speer die zijn draaizwaai uit je hand slaat
     (`ontwVlucht`) en een speer die op weg terug is (`javLost`) tellen mee in `pfTel`, `spTel` en `ardhiTel`
     (`speerEldersTel`). Zonder dat gaf `ardhiStap` (en die van de Piercer en Pathfinder) de soort aan een gewone speer
     die je intussen pakte, en had je na het trekken twee Ardhi's Reach. In Co-op onthoudt de gast de soort van zijn
     speer in Reinier (`reiMijn` is een Map, `blauw` in `reiVast`).
   - Getest met `node tools/rei_speer_test.js [map]` (alle gevallen hierboven, en met een map een afdruk van de speer in elk
     zesde frame van elke set, voor en in de rug). Wacht op art en audio: de ruk van voren en de echte stem.
4. **De schrik.** Zit zijn bijl vast, dan laten de lage zwaai en de lage stokklap hem terugdeinzen: zo'n 1 s pakt hij zijn
   bijl niet, genoeg voor 2 tot 3 klappen van een ander. Dezelfde animatie van Amir als nu (je raakt er ook andere
   vijanden mee). Een harde klap en een woedende kreet ("ARGH! DOG!").
5. **Aggro.** Een treffer 1, in de rug 2, een speer in zijn lijf of eruit trekken 4; zakt langzaam weg. Hij wisselt pas
   als de ander duidelijk meer heeft en hij een paar seconden op dezelfde zat; bij gelijk de dichtstbijzijnde. Zichtbaar
   aan zijn blik, en bij een wissel een rood streepje boven het naambordje en een grom.
   **Gebouwd** (01-12-2026, `REI.aggro`, sandboxknop **Aggro**): `reiAggro(s, slot, n)` in `hitReinier` (raak 1, rug 2),
   `reiSpeerVast` en `reiSpeerTrekKlaar` (speer 4); `reiAggroStap` laat het zakken (0,35 per s) en telt `s.aggT`, de tijd op
   zijn doel. De keuze zit in `mpcDoel` bij de host: `reiAggroDoel` wisselt naar de hoogste als die `marge` (2) meer heeft en
   hij `min` (2,5 s) op zijn doel zat; scheelt het minder dan de marge, dan de gewone keuze (dichtstbij, met `MPC.wissel`).
   Een wissel (`reiAggroWissel`): de grom en `streep` (1,8 s) een rood streepje boven het naambordje van zijn nieuwe doel,
   bij de anderen via het bericht `reiAg`; boven je eigen Amir naast Dazed (`reiAgStreepTeken`). Alleen Co-op: solo is er
   een doel. Aanleiding (Tom): een stokspeler die alleen blokt hield hem vast terwijl de ander zijn rug sloeg.
7. **Ontwapenen** (01-12-2026, `ONTW`, sandboxknop **Disarm**, `tools/ontwapen_test.js`). Tom vond hem met twee spelers te
   makkelijk als een stokspeler alleen blokt: in Co-op heeft het blok geen afkoeling (`blokKoel` is van de stoktribe). Nu
   slaat de draaizwaai (`reiZwaaiRaak`) je wapen uit de hand, ook als je blok hem vangt (dan geen leven en geen Dazed):
   `wapenKwijt(fromLeft)`. De speer vliegt in een boog (`ontwVlucht`) en landt als losse speer (`eigenSpeerLos`, E zoals
   altijd); een speer op je rug trek je pas na `rugNa` (1,6 s). De stokken vliegen apart weg en landen als `losseStokken`
   (plaatje `design/stokken/los.png`, uit `karakters/amir/stokken/bron/stok_grok.jpg`; de stokken uit de winkel en Kovu
   hebben een eigen `los_<soort>.png` uit `tools/stok_los.py`, en er vallen de stokken die je had: `ontwStokSoorten`, bij Kovu
   Kovu en de stok ernaast, in Co-op als vijfde veld in `lk`); tot je ze met E opraapt
   (`stokOpraap`, in `toggleSpear`) is `stokKwijt` waar: geen stokbeeld (de gewone sets zonder speer), geen slag, blok of
   grondklap. Ze landen niet in een ravijn of water (`ontwLandX`). Een nieuw level of de winkel geeft ze terug (`ontwReset`).
   **DISARMED** staat in het geel boven Amir zolang hij zijn wapen kwijt is (27-12-2026, `ontwNu`, `ontwTekstTeken`; eerst was het 1,4 s
   "Disarmed"), in de stijl van STUNNED en MOMENTUM (`statusWoord`). Voor de speer onthoudt `ontwSpeer` het, tot er weer een in zijn hand is; een
   zelf geworpen speer telt niet. Dazed, Shaken en het bommetje gaan voor. In Co-op gaat het als `ow` in zijn stand mee en staat het ook boven
   zijn naam bij de anderen (`ontwAnderTeken`). In Co-op: `wp` in `au2` (`mpcAu2Wap`), de gast ontwapent zichzelf; zijn stokken op de
   grond gaan als `lk` in zijn stand mee voor het beeld van de anderen. De vlucht zelf zien de anderen niet.
   Meegenomen: een blok op de kap of de zwaai gaf Dazed (het blok zet `invuln`, en dat telde als treffer); nu niet meer
   (`stokBlok.vang` voor en na). De uitvalskap blijft gewoon te blokken, de zwaai rol of spring je.
   **De vuurspuwer** (26-12-2026, Tom): hij verliest zijn fakkel, geen stokken. `ontwFakkelNu` kiest de fakkel in zijn hand
   (gewoon, Heavy of Ilúvatar), `ontwFakkelVlieg` start hem op de plek en hoek waarin hij hem vasthield en laat de draai uitkomen
   op hoe hij ligt, `ontwFakkelTeken` tekent hem met de vlam. Hij zit in dezelfde lijst en hetzelfde veld `lk`, als soort `fakkel`,
   `fakkelz` of `fakkelw`. Zolang hij ligt houdt Amir zijn eigen lijf en outfit zonder fakkel en vlam: `vaSpulNu` geeft dan `x`, en dat
   gaat in zijn beeldnaam mee naar de anderen (eerst viel hij terug op het lijf van de gewone Amir). Maten in `ONTW.fakkel`. Zijn aanvallen lopen
   nog gewoon door zonder fakkel: of dat zo moet is een keuze voor Tom.
6. **De draaizwaai rondom.** Gedaan (01-12-2026): de volle draai `draai360` met een tweede raakmoment achter hem (zie boven).

Wacht op art en audio: de ruk van voren, en een eigen stem (een veteraan met een zwaar
Sahel-accent, in Voice Design). Tot die er is staan de roep en de kreet als tekst in beeld met zijn pijnkreun.

Hoe we verder werken: elke volgende stap in een eigen chat (regel 10), die leest dit plan, bouwt een stap met een
sandboxknop om te vergelijken, en zet hier bij die stap **Gebouwd** met de getallen en namen.

## De groene bijl (01-12-2026)

De nieuwe bijl (met een blad, het bot en de groene lappen) gloeit: een groene waas om het blad en twee groene scheuren
die licht geven, de lange barst schuin door het midden naar het bot en de grootste langs de bovenkant. Uitgezocht in een
proef met Tom (de artifact "De groene bijl"): in rust bijna stil, geen sintels of slierten, geen gloed die oplicht in de tell.
Zijn keuze: waas 6, twee scheuren, licht van de scheuren 0,60, de flits bij de inslag en uitdoven bij de dood.

- **Gebakken per frame** (`tools/rei_gloed.py`): de bijl staat in elk frame als een vast plaatje (op 0,303 van de bron),
  alleen gedraaid en verschoven. Het script zoekt per frame waar (SIFT op `gloed/bron/bijl.png`; lukt dat niet met draaien
  en schalen, dan een vrije vervorming, voor de draai met zijn rug naar de camera) en legt daar het blad (`blad.png`) en de
  scheuren (`scheur.png`) op. Alleen waar het frame de bijl ook echt laat zien telt het mee, dus een hand of zijn lijf
  voor de bijl dekt de gloed af. Uit: `enemies/reinier/gloed/<frame>.webp`, links de waas (zonder de bijl zelf), rechts de
  scheuren met hun licht, en `gloed.json` met de frames die er een hebben. 326 van de 333; zonder: d19, v7 tot v9 en v14
  tot v16 (de bijl achter zijn lijf). Na een nieuwe export van Reinier opnieuw draaien, met `--blad map` een contactblad.
- **Tekenen** (`REI_GLOED`, `reiGloedTeken`, in `reiTeken` direct na het frame): beide helften op de rechthoek van het
  frame. De waas ademt een tikje (`adem`, `ademA`), de scheuren niet. Bij de inslag van de kap een groene flits in het stof
  (`reiGloedFlits`, `s.gloedFlits` uit `reiInslagFx`), gewoon gemengd zodat groen op een warme grond niet geel wordt. Sterft
  hij, dan dooft de gloed in `doodDuur` (1,5 s, `s.gloedLeven`). Niet in de veeg en het overvloeien.
- **De keuze** (`reiGloedSterk`): bij Play van een level met Reinier 1 de rij **Axe glow** (On, 50%, Off, `duoKeuze.gloed`,
  `reiGloedKeuze`); 50% is alles op halve sterkte, Off laadt de plaatjes niet eens (`reiGloedLaad`). In de sandbox de knop
  **Axe glow** in de rij van Reinier (`REI_GLOED.sandbox`). Overal anders staat hij aan. Reinier v2 heeft een andere bijl en
  geen gloed.

## De tandenknots: de nieuwe bijl (01-12-2026)

Tom vond Kovu (de stok die overblijft als de bijl breekt) in de hand niet indrukwekkend genoeg en zonder bijlkop een mager
knuppeltje. Daarom een nieuwe bijl die als knots ook goed is: de steel loopt uit in een dikke knotskop met ijzeren ringen
en een ijzeren dop, met witte slagtanden aan de punt en op de zijkant (het bot bleef, maar nu in de lengte van de knots),
een vol bijlblad bovenop (smal bij de knots, breed bij de snijkant), roodbruin hout, felgroen koord en een felgroene wimpel
(zichtbaarder op zand en in de schaduw). Grok-post c36ea7db; de uitleg en alle tussenstappen in het projectdoc
`claude/reinier_drop_bijl.md`.

- **In zijn frames** (`tools/rei_bijl_wissel.py`): per frame de oude bijl zoeken zoals `rei_gloed.py` dat doet (op de oude
  bijl, `gloed/bron/bijl_oud.png`), de zichtbare oude bijl weghalen en de nieuwe met dezelfde transformatie neerleggen,
  onder zijn lijf (handen en lijf blijven ervoor). De nieuwe ligt in het assenstelsel van de oude: punt op dezelfde plek, as
  op dezelfde hoogte, even lang tot het eind van de kop (schaal 0,805 van `design/kovu/bron/bijl_nieuw.png`). Wat de oude
  bijl bedekte en de nieuwe niet wordt doorzichtig als het aan de achtergrond grenst, en ingekleurd uit de rand als het in
  zijn lijf ligt. De oude bron staat in `enemies/reinier/bron/bijl_oud/` (het script werkt altijd vanuit daar), en
  `gloed/bron/wissel.json` zegt welke frames gewisseld zijn. Volgorde: `rei_bijl_wissel.py`, `rei_opfris.py`,
  `rei_speer_anker.py`, `rei_gloed.py`, `gen-offline-manifest.py`.
- **Gewisseld in 326 van de 333.** In v14 tot v16 zit de bijl achter zijn rug (niets te wisselen). In **d19 en v7 tot v9
  staat nog de oude bijl**: daar is hij klein, in perspectief en vaag van de vaart, en SIFT vindt hem niet (ook niet met een
  homografie). Die vier moeten nog met de hand.
- **De gloed** (`rei_gloed.py`) zoekt nu de nieuwe bijl: `gloed/bron/bijl.png`, `blad.png` (de waas om de hele kop: blad,
  kraag, knots en tanden) en `scheur.png` (de getekende scheuren in het blad) maakt `rei_bijl_wissel.py`; de oude staan als
  `*_oud.png`. 321 frames met gloed (was 326): ook d30, d31, d34 tot d36 vallen nu af.
- **Let op**: met de bijl op zijn schouder (i0 tot i31, de vechtidle) loopt de steel voor zijn gezicht langs, zoals de oude,
  maar nu komt het witte bindsel met het groene kruis op zijn gezicht. Werkt het slecht in het spel, dan het bindsel daar
  weglaten.

## Nog niet

- Geen Co-op/Multiplayer, geen sneak, gif, stofsweep of shove-reactie, geen eigen stem (hij leent de bandiet).
- De omslag op de helft (tulband af, hinken),
  idle en lopen: zie het ontwerp.

## Testen

`node tools/reinier_test.js [map]`: laadt Rainibe: Test 1, volgt zijn toestanden, maakt afdrukken en raakt hem dood.
`node tools/rei_speer_test.js [map]`: de speer in zijn lijf (stap 3), alle gevallen, met een map ook de speer in elke set.

## Reinier v2: de 3/4-Reinier met de greep (30-11-2026)

Een tweede Reinier naast de oude, in het nieuwe 3/4-ontwerp (gele tulband, ooglap, blauwe jas, ijzeren schouderstuk). Een
spawn met `v2: true` (`makeReinier2`, `updateReinier2`, `hitReinier2`, `reiTeken2`, alles onder `REI2`). Alleen in
**Rainibe: Test 2** (`REI_2`) en in de sandbox (**Reinier v2**). De oude Reinier en Test 1 zijn niet aangeraakt.

- **Gedrag**: rust, ren (`r0` tot `r7`), klaar (de vechtstand `i0` tot `i27`, idle_adem_v3), de uitvalskap (`D.kap`, klap op
  beeld 45, `rei2KapRaak`: 2 levens, de stofwolk en de hoop aarde van de oude Reinier), dan trekt hij aan de vastzittende bijl
  (`D.trek`). Het strafvenster (`rei2Open`) is dat trekken tot de greep: de eerste treffer telt dubbel.
- **De greep**: is hij bij beeld `D.grijpVan` (ruim 2 s trekken, `REI2.trekFps`) en sta je binnen zijn bereik (`rei2Bereik`:
  `grijpVoor` voor of `grijpAchter` achter zijn voeten, op de grond, niet aan het rollen), dan laat hij de bijl staan en grijpt
  hij (`rei2GrijpStart`). Amir en Reinier delen de afstand tot de plek voor zijn vuist (`offDoel`: verder weg zet Reinier 70
  procent van de stap, te dichtbij wordt Amir vooral teruggeduwd), zodat je niet ziet waar je precies stond. Daarna `REI2_GRIJP`:
  de beelden `g0` tot `g61` met de duren uit de preview (`rei2Duur`), Amir per beeld op Toms plek uit de tool (`D.amir`, x en
  hoogte in exportpixels). Geluiden (`rei2GrijpBeeld`): de duw en een grom bij de greep, een lage lach (`rei_lach`) als hij je
  hoog houdt, KABAM (`rei_kopstoot` met `ahhit`, schok, hitstop, 1 leven) op beeld 45, een brul (`rei_brul`) bij de draai en een
  zoef bij het loslaten. Hij is onaantastbaar tot hij naar zijn bijl loopt (`REI2_O0`).
- **De worp en Amir**: Amir vliegt draaiend over zijn rug (`rei2Loslaten`, `vlucht`), landt met een plof en stof, ligt
  `REI2.ligT` en staat op (de val achterstevoren, `op`). Amir in de greep is de eerste beeld van de val (`neer_00`), op de grond
  de laatste; getekend door `rei2AmirTeken` (`rei2AmirWeg` houdt de echte Amir weg, `rei2Vast` zet hem vast). Valt hij in een
  gat, dan neemt de gewone val het over.
- **Het oprapen**: hij loopt terug naar de bijl (`po0`), pakt de steel (`po1`), rukt hem los (`po2`) en gaat via `pi00` tot
  `pi28` (idle_dreig) terug in de vechtstand. De bijl in de grond (`bijl`) groeit tijdens de greep ongemerkt van 0,6 naar de
  maat van zijn hand.
- **Staat Amir niet in zijn bereik**, dan trekt hij de bijl gewoon los (de rest van `D.trek`) en schuift het anker naar zijn
  voeten (`rei2Schuif`).
- **Nog niet**: (zie ook "Afstelling, ronde 1" hieronder, dat gaat voor de getallen hierboven) geen schijnkap, draaizwaai of
  bijlworp in v2, geen Co-op-afhandeling van een tweede speler (wegspringen voor de weggegooide). Amir hangt in zijn
  geraakt-pose; een eigen weggegooid-animatie volgt.
- **Assets**: `enemies/reinier2/` (webp per beeld en `reinier2.json`: per beeld `[dx, dy, w, h]` in exportpixels t.o.v. het
  anker, de teen van zijn voorste voet in de vechtstand; `voet` per beeld; `wPerE` spritepixels van Amir per exportpixel).
  Gemaakt met `tools/rei2_export.py` uit de werkmappen van de Grok-clips (kap5, kap7, trekA tot D, grijpA, optil, kop, worpP,
  de oppak-poses en idle_adem_v3, ren_E): de groene bijl wordt staal en hout (`kleur`), het trekken wordt naar de maat van de
  vechtstand teruggeschaald (de clip zoomde in), en de greep sluit aan op het trekbeeld dat er het meest op lijkt (`grijpVan`).
  Let op de eenheden in het spel: wereld-x is in schermpixels (`rei2S`, `rei2G`), hoogtes (`ph`) in spritepixels van Amir.
- **Testen**: `node tools/rei2_test.js [map] [--weg]` (met `--weg` loopt Amir weg tijdens het trekken).
- **Art opgefrist** (30-11-2026): v2 was zachter dan de rest (verzadiging 0,35 tegen Amir 0,43 en de bandiet 0,47), nu 0,44.
  Dezelfde stap als de oude Reinier: kleur x1,18, contrast x1,12 (PIL), unsharp mask (straal 1,5, 90 procent, drempel 0) en
  de rand van 2 px langs het silhouet (alfa > 128) maal 0,5; de alfa blijft gelijk. Het script van toen stond niet in de repo,
  de waarden zijn teruggemeten uit de oude frames van voor en na (`python3 tools/rei2_opfris.py --proef map` legt ze naast
  elkaar). **Waar het gebeurt**: niet in `rei2_export.py` maar in `rei2_kleur.py`, vlak voor het wegschrijven van elke webp
  (`opfris` uit `tools/rei2_opfris.py`). De export is de invoer van het omkleuren (`bron/`), en het omkleuren zet de kleren op
  een vaste doelkleur, dus opfrissen ervoor zou de extra kleur weer wegnemen. `bron/` blijft onopgefrist en `rei2_kleur.py`
  schrijft altijd vanuit `bron/`, dus opnieuw draaien frist niet dubbel op. De werkmappen van de Grok-clips bestaan niet meer;
  de frames zijn opnieuw uit `bron/` geschreven met `rei2_kleur.py`. Ook de bijl in de grond (`bijl.webp`) is opgefrist,
  anders dan `hoop.png` bij de oude: hij groeit in de greep naar de bijl in zijn hand en moet daar gelijk mee ogen.

### Afstelling, ronde 1 (30-11-2026)

Gespeeld met `tools/rei2_speel.js` (echte toetsen, Lives, speer en stokken, de stijlen raam, gretig, blijf, weg; met
`--video` een opname en `--taai` om de hele greep te zien). Wat er nu staat en waarom:

- **Kleur**: hij heeft de kleuren van de oude Reinier (crème tulband, donkergroene jas, beige kleed, olijf broek, rode
  windsels (helderder), bruine riem). `tools/rei2_kleur.py` kleurt per stof uit een strenge kern plus een ruime rand die bij de
  dichtstbijzijnde kern hoort (zo pakt de broek geen rode vlekjes op de huid); de oude kleuren staan in
  `enemies/reinier2/bron/` en het script schrijft altijd vanuit daar. `--midden` zet per beeld het midden onder zijn voeten
  in de json (`midden`): `voet` volgt niet steeds dezelfde voet (in de vechtstand de achterste, in de ren de steunvoet).
- **Fris en moe** (`kracht`, `moe`, `kappenZak`): fris rent hij (de draf op 9 beelden per s), kapt hij snel na een trage tell
  (`kapFps` per stuk: opzwaai, slag, nazakken) en kapt hij meteen opnieuw als je na het losrukken nog dichtbij staat
  (`combo`). Fris vangt hij elke slag buiten zijn raam op de steel (een tik, vonken, je wordt teruggeduwd, geen schade).
  Na zoveel kappen als de knikkerzak zegt (2, 3, 3 of 4) is hij op: hij leunt op de vastzittende bijl en hijgt (`adem`,
  trek-beelden 8 tot 22 heen en weer, `brutus_adem`), wijd open. Daarna is hij moe: hij loopt (5 beelden per s), ademt
  zwaar (schouders op en neer), kapt trager, het raam duurt langer en elke treffer telt 1,5. Is hij op adem (`herstel`),
  dan brult hij en is hij weer fris.
- **Moe zien** (`REI2_MOE`, `rei2MoeTeken`, `rei2ZweetStap`): zolang hij moe is of op zijn bijl hijgt staat er **TIRED**
  boven zijn health-balk (in de stijl van STUNNED), met eronder een blauw balkje dat volloopt naarmate hij op adem komt (vol
  is weer fris, dan brult hij). Bij zijn hoofd spatten zweetdruppels en komen ademwolkjes voor zijn mond.
- **Zijn lijf** (`rei2Blok`, `REI2.blok` 150): Amir kan niet meer in hem staan (in het spel botst hij met geen enkele
  vijand). Op de grond binnen 150 spritepixels van het midden onder zijn voeten schuift Amir terug naar zijn eigen kant;
  doorrollen en overspringen kan wel. Draaien doet Reinier naar waar Amir t.o.v. zijn lijf staat, niet zijn anker.
- **Windsels**: helderder rood (160, 52, 50) dan bij de oude Reinier, anders vielen ze weg tegen zijn huid en de grond. In de kap, de greep en de
  worp zijn de windsels in de bron verzadigder blauw (tint 205 tot 215, net als de jas), dus vielen ze buiten de tintkern en
  bleven ze half blauw. `windselOnder` in `tools/rei2_kleur.py` vangt ze op hoogte (een los blauw stuk onderin het silhouet is
  windsel) en met een zaai op het lichtere blauw dat een paar pixels groeit (de voet die aan de zoom van de jas raakt). De
  zool van de achterste voet in k38 en k39 gaat met de hand (`WINDSEL_VAK`).
- **De greepzone** (`rei2ZoneTeken`, aan of uit bij Play met **Grab zone**, `duoKeuze.greepZone`, het levelveld
  `greepZoneKeuze`, alleen Test 2): zolang zijn bijl vastzit ligt er een strook op de grond zo ver als hij grijpt (van
  `grijpAchter` achter tot `grijpVoor` voor zijn voeten), van geel naar rood naarmate de tijd opraakt, met een balkje dat
  naar zijn voeten leegloopt en de seconden tot de greep erboven. Sta je erin, dan knippert de rand.
- **Schade**: `hp` 28. Fris in het raam 1, moe 1,5, de eerste treffer in een raam dubbel. De kap kost 2 levens, de
  kopstoot 1.
- **Het raam**: fris 1,8 s (`trekFps` 31), moe 2,7 s (`moeTrekFps` 21); daarna grijpt hij wie binnen `grijpVoor` (320
  spritepixels, ruim een Amir) voor zijn voeten staat. Gemeten: een slag aan het begin van het raam en dan wegsprinten of
  -rollen lukt; een tweede slag laat aan het eind wordt gegrepen. Ook het teruglopen naar zijn bijl na de greep (`po`) is
  een raam.
- **De loop**: de snelheid volgt uit de pas (`rei2Pas`, uit `voet` van r0 tot r7) en hij zet een stap per beeld, zodat
  de steunvoet echt stilstaat (nagemeten: 0 px verschuiving binnen een pas). Wisselen tussen staan en rennen houdt het
  midden onder zijn voeten op zijn plek (`rei2Wissel`), en hij stopt pas als de kap vanaf de plek waar hij dan staat op
  Amir landt. De kap raakt alles tussen zijn startplek en het blad, ook wie te dichtbij staat.
- **De greep**: Amir werd op het midden van de camera getekend in plaats van op zijn eigen plek (`pcx`), en hing daardoor
  naast de vuist zodra de camera voor hem uit liep. Nu zit hij in de vuist (kraag), gaat mee naar het hoofd voor de
  kopstoot en draait mee. De duren (`rei2Duur`) zijn korter: van de greep tot de worp nu zo'n 3,5 s (was 5). Amir hangt
  ineengedoken (neer 3) en na de kopstoot slap (neer 8), bungelt een beetje, en komt overeind via handen en knieën.
- **Geraakt en dood**: een korte schok weg van de klap (`schok`) en een lichte flits. Dood: hij wankelt, laat de bijl
  vallen (po0, zonder bijl) en slaat achterover tegen de grond met een plof en stof (`REI2_VAL`), dan vervaagt hij.

Nog niet goed (eerlijke lijst):
- Amir in de greep is nog een frame uit de val (neer 3 en 8), geen eigen hang-pose met bungelende benen.
- De dood is een gedraaid beeld (po0), geen eigen animatie; liggend snijdt de voorgrond hem soms af.
- Er is geen eigen moe-loop: moe is de ren-cyclus op 5 beelden per s met zware adem, dat leest als sjokken maar niet als lopen.
- Fris heeft geen echte swing-combo (er zijn alleen kap-beelden): de "combo" is een tweede kap direct na het losrukken.
- Amir kan door hem heen lopen (geen lijfbotsing), net als bij de andere vijanden.
- De afweer heeft geen eigen pose: alleen vonken, een tik en de duw.
- De kap kost 2 levens: wie de eerste kap mist en daarna gegrepen wordt, is in drie levens dood. Bewust zwaar, maar nog
  niet door een mens gespeeld.
- Geluid is alleen in de code nagelopen (adem, brul, plof, tik); de volumes zijn niet beluisterd.


## Zijn stem (01-12-2026)

Een eigen ElevenLabs-stem "Reinier" (Voice Design v4, remix met een Toeareg-Berberaccent: oud, laag, rauw, grommend). De teksten
schrijven we in Berber-Engels (th wordt z, p wordt b, "kelb" en "ungif" als scheldwoorden), zo spreekt de stem het accent uit.

- `rei_war.mp3` + `rei_dreun.mp3`: "I. BROUGHT. WAR!" met een diepe dreun eronder, een keer als hij binnen
  `REI_STEM.aankondig` halve schermbreedtes van het midden komt, met een lichte schok (`reiStemStap`). In Co-op klinkt hij sinds 28-12-2026 meteen als hij het level in komt, bij iedereen.
- `rei_comezen1.mp3`, `rei_comezen2.mp3` ("Come zen, ungif! I have seen a tousand battles!") en `rei_speerhier.mp3`
  ("Yourr sbear is heere, ungif... come get eet."): als een geworpen speer hem raakt (knikkerzak `speerZak`).
- `rei_kelb.mp3` ("AAGH! KELB!") en `rei_ungif.mp3` ("GAAH! UNGIF!"): bij een gewone treffer, om en om met de oude
  `rei_pijn.mp3` (knikkerzak `pijnZak`).
- Tussen twee zinnen zit `REI_STEM.tussen` s (`reiStemKlok`); de dood en de oude pijn gaan altijd door.

Nog te doen: "Patience, kelb. One mistake... is all I need." (als hij in beeld komt), "Hhh... good... timing." (dood),
"Hrgh!" (korte pijn), en een overdonderende "WAR!" via Voice Changer (Tom neemt hem zelf op).

### Als hij Amir raakt (01-12-2026)

Bij elke treffer op Amir (kap, zwaai, en de kap van Reinier v2) speelt `reiRaakAmir`: altijd de klap (`raak`), 2 op 6 de kreet
"Like ze ozzers" (`rei_ozzers.mp3`, via `reiStemZeg`, dus niet als hij net iets zei), en 2 op 6, `REI_RAAK.echoNa` (0,3 s) na de klap en op volle sterkte (`echoVol` 1; eerst 1 op 4 op 0,18, toen 0,45, allebei onhoorbaar onder de klap, daarom zijn de bestanden ook met een compressor opgehaald, de oude staan in `sounds/bron/rei_echo/`); sinds 02-12 bij elk contact van de bijl (`reiEcho`): een treffer op Amir, de bijl in de grond, een blok en een slag die hij op de steel opvangt, hooguit een per `REI_RAAK.echoRust` (1,2 s); in Rainibe: Test 1 en Test 2 (`REI_LEVELS`) bij elk contact, om hem te kunnen beluisteren
de echo van een oud slagveld eronder, een van drie versies (`rei_echo1` tot `rei_echo3`, op gelijke sterkte gezet). Alle kansen uit
een knikkerzak (`kreetZak`, `echoZak`, `echoSoort`). Nog te doen: het slepen van de bijl als hij loopt.

**De whispers** (02-12-2026, Tom): bij Play van Rainibe: Test 1 kies je Whispers (Off, Soft, Medium, Loud, Very loud:
0, 0,5, 1, 1,6, 2,4 maal `echoVol`, `duoKeuze.fluister`) en Whisper sound (Whisper of Plain, `duoKeuze.fluisterStijl`);
buiten de Reinier-tests Medium met fluister. De fluisterbewerking (`reiFluister`, `REI_FLUISTER`) speelt de echo op de
gedeelde AudioContext: hoogdoorlaat op 700 Hz (geen borststem), een ademkleur rond 4,5 kHz, de stem maal ruis als hese
toonloze laag die de woorden volgt, twee geesten (45 en 110 ms later, iets lager en hoger, links en rechts), het geheel
zwerft van de ene kant naar de andere met een galm erachter. Een compressor haalt de pieken van de hese laag en een begrenzer
aan het eind houdt Loud en Very loud zonder kraken. Nagemeten: Medium even hard als de oude echo (energie 1,05 maal), Very
loud zo'n 1,9 maal. Loopt de context niet of is het bestand nog niet binnen, dan de gewone echo.


## De kist van Reinier (de drop)

Als Reinier sterft, laat hij altijd een kist achter: niet de gewone schatkist (`KIST`, `spul_kist.png`) maar zijn eigen
nomadenkist. Het plaatje staat klaar in `design/kist_reinier/kist_reinier.png` (526x436, vrijstaand): een reiskist van een
woestijnnomade, hout met geometrische patronen in groen en beige, leren riemen, mat ijzeren hoeken, een ijzeren slotplaat,
een leren hengsel bovenop met een groen gevlochten koord dat schuin over de kist naar een kwast linksonder loopt, en een
tweede kwast die over het deksel naar rechts ligt. Gekozen door de opdrachtgever (01-12-2026) uit twee voorstellen.

- Open stand: `design/kist_reinier/kist_reinier_open.png` (530x637), het deksel achterover met het hengsel en de bovenste kwast
  erop, de kist leeg (het goud tekent de code). Even breed als de dichte kist; zet ze allebei met de onderkant op de grond.
  Grok-post 7500807c, een edit van de dichte kist (28e07847), niet van een tussenstap.
- Bron: Grok-post 28e07847 (edit-reeks 8a47a704, 8798aca0, 5fc60b21), de tegel op schaal 1 in `bron/`; knippen met
  `tools/kist_reinier_knip.py`.
- De kwast linksonder hangt een paar pixels onder de onderrand uit: zet de kist zo neer dat de onderrand op de grond staat.
- Ingebouwd (01-12-2026): de baaskist (`KIST.baas`, `drawKisten`) tekent dicht `kist_reinier.png` en open `kist_reinier_open.png`,
  0,8 Amir breed (de open kist even breed, `ref`), met de onderrand op de grond (`bodem`, `bodemOpen`), goud in de bak (`binnen`,
  `rand`) en een veertje als hij opengaat. De drop en wat erin zit: zie "de baaskist" in `notities/episodes.md` (`BUIT`).
