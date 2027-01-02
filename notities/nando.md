# N'dondo (codenaam Nando), elite van de bandieten

De man met de rode jas die messen uit zijn jas trekt. Een elite, ongeveer zo zwaar als Reinier, geen baas (regel 12). In Test Lab,
Elite tests, N'dondo: **N'dondo: Test 1** (`NANDO_1`, je bestuurt hem zelf, zonder tegenstander) en **N'dondo: Test 2** (`NANDO_2`, Amir vecht
tegen hem), en **N'dondo: Test 3** (`NANDO_3`, letterlijk Test 2 met een andere timing, zie hieronder). Ook in de sandbox (knop N'dondo), en als optie in
Survival en Co-op. **N'dondo: Test 4, Correctie animaties 1** (`NANDO_4`) is Test 3 met betere animaties (`NAN_FIX`, zie hieronder). **In Survival en Co-op geldt de versie van Test 4** (`nanFixAan`, Tom, 29-12-2026); de sandbox en Test 3 hebben de timing van Test 3 (`nanTempoAan`), en Test 2 blijft de oude versie, als vergelijking.

## Hem zelf besturen (NAN, N'dondo: Test 1)

Op verzoek van Tom (27-12-2026), om de animaties te voelen. Zelfde opzet als Andre in Test 112: Amir staat onzichtbaar op zijn plek, de
camera volgt, en `nanToets` vangt alle toetsen af. `level.nando: true` zet het aan. Test: `node tools/nando_test.js [map]`.

| toets | wat |
| --- | --- |
| A, D (Shift erbij) | lopen (rennen) |
| W | springen, sturen met A en D |
| S | salto achteruit, met "Too slow." |
| spatie | de reeks: kruishaal, steek en door, wervel |
| 1, 2, 3, 4 | kruishaal, wervel (nog een keer 2 tijdens het draaien: dubbel), lage steek en door, sprong in de wervel |
| 5, 6 | klein mes gooien ("Catch."), het grote zwaard gooien en een nieuw trekken |
| 7 | geraakt |
| 8, 9 | dood op zijn knieen, dood leunend op zijn zwaard: hij wacht in de praatlus, nog een keer en hij valt, nog een keer en hij staat op |
| P, punt, [ en ], H | pauze, een beeld verder, langzamer en sneller, label |

Een toets tijdens een slag wordt onthouden en volgt erop. "Bleed quiet." klinkt na 1 op 4 slagen (knikkerzak), de aankondiging aan het begin.

**De bestanden.** `enemies/nando/beeld/<beeld>.webp`: 446 beelden, lijf en zwaard samen, strak bijgesneden, uit de originele Grok-clips
(`bron/grok/`, hele ID in de naam). De letter is de clip, het getal het clipbeeld. `nando.json`: per beeld de plek, per animatie
`[beeld, ms, dx, dy, reis]`; `reis` is hoe ver de slag hem vooruit brengt (min is naar voren). Schaal 1,44 px per eenheid, 280 eenheden is
zijn lengte (`NAN.tall`: 1,5 Amir rechtop, dus groter dan Reinier met 1,37; op 28-12-2026 eerst 1,3, toen 1,37. Hij vecht
diep door zijn knieen: in de vechthouding stak hij met 1,37 niet boven Amir uit, en zijn hoofd was even groot als dat van Amir). Zijn zwaard zit in de beelden zelf en is op 28-12 opnieuw gebakken: iets langer ten opzichte van zijn lijf
(154,5 op het beeld van 640, was 148). Wat er op welk beeld klinkt staat in `NAN.tik`. Slag, stap en worp zijn bestaande geluiden; zijn stem is van hem.

**Zijn voeten (28-12-2026):** in de clips schuift hij tijdens een slag naar achteren, waardoor beide voeten zweefden. `python3 tools/nando_voeten.py` zet per beeld de
laagste voet op de looplijn (`dy` in `nando.json`); draai hem na nieuwe beelden of een nieuwe animatie. Zijn verste voet staat in rust 0,081 Amir hoger (bij 1,5 Amir)
(perspectief, bij de anderen zo'n 0,05). Decor begint op 0,092; `rotshol` en `grotmond` hebben daarom `sink: -0.01`.
Staat alleen zijn verste voet nog op de grond, dan houdt hij die hoogte (`BLIJFT` in het script, 1-1-2027): eerst zette het script ook die op de looplijn, en zakte zijn hele
lijf in een beeld (begin van de wervel, de sprong, beide doodanimaties). In tien beelden hing zijn achterste voet te hoog (eind van de kruishaal en van de wervel);
`python3 tools/nando_been.py` haalt alleen dat been omlaag, uit de originelen in `bron/been/`. Op de naad in de kruishaal hebben drie beelden in `NAN_FIX` een eigen dy.

**De stem** (ElevenLabs, daar nog "N'ondo", Congolees accent, `sounds/nando/`): Two blades. One grave. / Catch. / Too slow. / Bleed quiet., een
pijnkreun en een laatste adem. Van elk de eerste versie, van de laatste adem de tweede.

**Licht, schaduw en stof** (Tom, 28-12-2026). Als vijand heeft hij overal, ook in Co-op, de schaduw van Amir en de bandiet: zijn eigen beeld als silhouet, van
de zon af (`ndoSchaduw`), en het licht van een lage zon, een fakkel of een raam op hem (`persLicht`, onderaan `nanBeeldTeken`). Is het druk (`drukAmirSober`),
dan een platte ellips en geen licht, en als lijk ook. Ver weg houdt hij zijn schaduw, anders dan de bandiet: hij is er maar een. In Test 1 (je bestuurt hem zelf) nog de oude zachte vlek. Stof bij elke stap in de ren (`ndoRenStof`, zandkleurig),
niet bij het lopen: net als Amir, die alleen in de sprint stof maakt (`LOOPSTOF`).

## Het gevecht (NDO, N'dondo: Test 2)

Dit is de basis, zoals Test 2 hem heeft. Wat overal elders anders is (timing, zak, sprong, hijgen, lading) staat hieronder bij `NAN_TEMPO` en `NDO.lading`.

Gebouwd op 27-12-2026 volgens `notities/nando-gevecht.md` (daar staan de wensen van Tom, de tabellen met raakbeelden en de redenen). Hij is een
variant in `reinieren` (`s.nando`), zoals Reina: `makeNando`, `updateNando`, `hitNando`, `ndoTeken`. Alle getallen staan in `NDO`.

- **Een klok, twee gebruikers.** `nanZet`, `nanReis`, `nanTik`, `nanWerp`, `nanVolgende`, `nanKlok`, `nanVliegStap` en `nanBeeldTeken` krijgen `s` mee: `nanS`
  (Test 1) of de vijand (`s.nando`). Van de vijand is `s.x` altijd zijn lijf, ook midden in een slag (`ndoSchuif` telt de reis er elk beeld
  bij op, tot aan een rots of rand), zodat vuur, geest, Kovu en de grondklap hem raken waar je hem ziet.
- **Slaan** (`ndoDenk`, `ndoPlan`, `ndoSlaat`): haal1 (stap weg), haal4 (spring), haal2 (buk) uit een zak, met een waarschuwing (`s.tell`: hij zakt in, een
  glans over het blad). Raak is het lijnstuk van het blad (`ndoBlad`, `ndoSlagRaak`), te zien met de hitboxen aan. De wervel heeft een ondergrens
  (`wervelOnder`, bukken) en de steek een bovengrens (`steekBoven`, springen).
- **Gooien** (boven 3 Amir, of als een rots hem tegenhoudt): klein mes, groot zwaard, of doorrennen. Na het grote zwaard is hij open (`s.leeg`) tot
  beeld 21 van `trek`.
- **Reageren:** `ndoSpeer` (3 van 5), `ndoSlam` (2 van 3, bij `gkStart`), `ndoVuur` (2 van 3, in `vsKoolZet`). Alleen als `ndoLeest`.
- **Tweede helft** (7 levens): dubbele wervel, kortere pauzes, en de lichtworp (`s.licht`, soort `licht` in `NAN.worp`), een gouden zwaard door iedereen heen.
- **Dood:** `dood1` of `dood2`, `NDO.zet.dood` s pauze in de praatlus (plek voor de dialoog of finisher), vallen, liggen, vervagen. In Test 2
  speelt dat het level uit (`level.eindElite`). Geen drop.
- **Het paneel** N'dondo: tune (`level.nandoTune`, `NDO.schuif`): levens, rensnelheid, waarschuwing, pauze, speren (van 5), grondklap (van 3), vuur (van 3), tijd
  tussen reacties, begin tweede helft, lichtworp aan of uit, pauze voor hij valt. Bewaard in de browser.
- **Test:** `node tools/nando_gevecht_test.js [map] [--level=3 of 4] [--deel=...]`.

### De timing van Test 3 (`NAN_TEMPO`, Tom, 28-12-2026; ook in Survival, Co-op en de sandbox)

Tom vond zijn slagen traag, "allemaal op een tempo". Gemeten: bijna alles liep op 40 ms per beeld, het tempo van de Grok-clip (24 per s), en de
waarschuwing hing op het eerste beeld. Amirs tweede stokslag doet zijn zwaai in 60 ms en houdt de klap daarna ruim 350 ms vast. Test 3 heeft nu:

- **Aanloop:** hij wacht op `houd` (beeld 2, bij de wervel 3), met het zwaard naar achteren, 0,3 / 0,42 / 0,55 s uit de zak.
- **Haal:** 16 tot 18 ms per beeld (was 40). **Klap:** 140 tot 150 ms stil. **Herstel:** vlotter.
- De kruishaal duurt nu 1,1 s in plaats van 1,6 (zonder de waarschuwing). Van het begin tot het eerste raakbeeld: 0,63 s, was 0,72.
- Raakbeelden, afstanden, schade, `trek` (de open plek na de grote worp), `geraakt`, `salto` en de dood zijn gelijk gebleven.
- Voor een speer telt een ruimer stuk van de draai als ontwijken (`NAN_TEMPO.wijk`), want de draai is korter; het blijft 3 van 5.
- **De dolk** (Tom, 28-12, na het spelen: te weinig tijd om te reageren): het pakken duurt langer (0,89 s van het begin tot hij loslaat, was 0,74) en hij
  vliegt een tiende trager (`NAN_TEMPO.worp`). Het grote zwaard is niet anders.
- **De benen** (Tom, 28-12: de ren ziet er suf uit): twee passen in 1,16 s in plaats van 1,88 (`NAN_TEMPO.benen`), het beentempo van Amir op die snelheid. Hij rent
  niet harder, dus zijn voet schuift iets. De lus had 9 beelden en hinkte (de ene pas zweefde een beeld, de andere twee); sinds 2-1-2027 zijn het er 20, uit dezelfde clip (`tools/nando_ren.py`: elke ronde in de clip valt net ergens anders). De voetstappen staan overal harder (`NAN.tik`).
- **De geluiden** (`NAN_TEMPO.tik`, `sounds/nando/`, Toms keuzes van 28-12): woesj zonder metaal (kruishaal, steek), eigen wervel, mesworp 1 en 2 om en om, zwaardworp
  alleen als hij gooit, een kreun bij de salto en "Too slow" pas na de landing, een harde klap met stof als hij dood valt. Geen geluid vooraf en geen geluid bij het
  trekken van het zwaard. Raakt hij jou, dan klinkt `prik`. Alleen Test 1 en 2 hebben nog `NAN.tik` met de geleende geluiden.
- **De uitval** (`NAN_TEMPO.uitval`; Tom, 28-12: "ik mis voorwaartse bewegingen bij zijn aanvallen"): in de haal zelf schiet hij naar voren. Kruishaal tot 1,6 Amir (was 0,7),
  steek 1,7 (was 0,6), wervel 1,2 (was 0,6), dubbele wervel 2 (was 0,9). Hij begint ook van verder weg (`bij`, `steek`) en stopt vlak voor Amir (`vol`), zodat hij niet over
  je heen zwaait. Loop je op tijd achteruit, dan mist hij nog steeds.
- **Open na zijn eigen worp** (Tom, 28-12: "ik zou graag willen dat hij na een eigen geworpen voorwerp kwetsbaar is voor een worp"): na de dolk of het gouden zwaard licht er kort goud op
  op zijn borst (`flits`), hij struikelt voorover en hijgt (`hijg`: uit, in, uit). Van het loslaten tot beeld `hijgTot` (zo'n 2,3 s; een ademhaling duurt 1 s, met een korte hang onderin) ontwijkt hij niet en telt **elke klap dubbel**, met elk
  wapen; een speer die je dan gooit ook als hij later aankomt (`_openV`, `ndoWorpOpenStap`). Raak je hem, dan wankelt hij een keer en blijft hij nog `hijgRaak` s open. Na het grote zwaard
  geldt het zolang zijn handen leeg zijn; dan hoor je alleen de hijg. Dubbel met elk wapen, de tijden en de flits zijn een keuze van Claude. Test: `--deel=terug`.
- **Eenvoudiger (Tom, 28-12: "we moeten hem iets versimpelen"):** de steek en door (`haal4`) zit niet meer in zijn zak (`NAN_TEMPO.zak`): zijn blad komt op 0,8 Amir langs, net als de wervel,
  en toch moest je springen in plaats van bukken. De beelden blijven, voor Test 1 en Test 2. De **sprong in de wervel** is nu ook een gewone aanval: tussen 1,9 en 2,9 Amir, een op twee uit een
  knikkerzak, hooguit eens in 5 s (`sprong`, `sprongT`). Na elke sprong hijgt hij uit (1,7 s, elke klap dubbel), op de tweede helft na de dubbele wervel. De **aanloop van de kruishaal** duurt 0,15 s
  langer, en hij zakt dieper en leunt achterover (`tellBij`, `zak1`, `leun`). De regel voor de speler: armen wijd of in de lucht is bukken, zwaard achter zijn schouder is achteruit, hijgen is slaan.
  Test: `--deel=simpel`.
- **Torch en zijn worpen (29-12-2026, overal):** het vuur uit Torch zijn mond, ook van de backjump, verbrandt zijn dolk en slaat zijn zware zwaard neer (`vsBrandWeg`). Het gouden zwaard is licht en
  gaat erdoorheen. Eerst stond `nanVlieg` niet in die lijst. In Co-op valt hij bij de anderen (`ndoV`; niet getest).
  De straal van de backjump duurt 0,3 s: een dolk op 0,8 tot 2,6 Amir haalt hij weg, van 5 Amir was F te vroeg en raakt de dolk. Test: `--level=3 --deel=verbrandt`.
- **Geluid van de wervels:** per draai twee zwiepen, `wervel` achter hem om en `woesj` als het blad langs Amir komt (het geluid piekt na 60 ms, dus drie beelden eerder). Geen stappen, wel hun stof: een lege
  naam in `tik` geeft alleen stof.
- **De beelden van `hijg`** (r3xx: het begin, r4xx: de lus) komen uit de originele mp4's; het oude mes is ingevuld met de kleur ernaast en het zwaard ligt voor de jas langs, achter zijn
  vuist. Zakt hij diep, dan draait het zwaard om zijn vuist zodat de punt boven de grond blijft.
- **Waar het aan staat:** `nanTempoAan`, de enige schakelaar: Survival, Co-op, de sandbox en een level met `nandoTempo` (Test 3). Hoe het bij een gast komt staat onder
  "Hoe het over de lijn gaat".

**De les voor elke nieuwe vijand:** Grok geeft de beweging, niet de timing. Zet na het knippen altijd zelf drie stukken: aanloop die hangt op
het verste punt, haal van 16 tot 25 ms per beeld, klap even stil, vlot herstel. Reina's stoot en dash hebben hetzelfde probleem (ideeënlijst van Tom).

### Correctie animaties 1 (`NAN_FIX`, Tom, 29-12-2026; Survival, Co-op en N'dondo: Test 4)

Tom miste iets in de feel. De analyse: geen aanloop en geen boog in de kruishaal, hij viel stil voor een slag, harde knippen tussen houdingen, en een treffer op hem
voelde licht. Test 4 is letterlijk Test 3 met `nandoFix: true` (`nanFixAan`); na de keuring van Tom staat hij ook in Survival en Co-op (`pvp.coop`). De sandbox en Test 1 tot en met 3 niet. Alleen bestaande beelden.

- **De kruishaal** begint met de houw uit de clip van de zwaardworp: het zwaard hangt achter zijn schouder (u88, `houd` 4), en gaat van boven naar voren (k92 tot k94). In die
  drie beelden liet hij het zwaard los; `python3 tools/nando_houw.py` bakt het terug in zijn vuist en zet ze in `nando.json`. Daarna de oude uitval en de haal omhoog.
- **De wervel** wacht op beeld 1, met twee voeten op de grond (was beeld 3, bevroren op een been). Tijdens elk wachten zakt hij de hele tijd door.
- **De geest na zijn dood (opgelost, 29-12-2026):** het nagloeien van het vorige beeld (`mengT`) en de knik (`rukT`) liepen af in `ndoFixStap`, en die draait niet meer als hij dood is: zijn vorige houding
  bleef vaag naast zijn lijk staan. Ze lopen nu af in `updateNando` zelf, bij de andere tellers. Test: `--level=4 --deel=geest`.
- **De wervel jaagt je na** (Tom, 29-12-2026: "feller en verder", te laat achteruit hoort raak te zijn, bukken of rollen is het antwoord): hij draait nu altijd **dubbel** (`haal2x`), en in de
  tweede helft **drie keer** (`haal2y`: `haal2x` met de beelden 20 tot en met 43 er nog eens in). De draaien volgen sneller op elkaar, hij komt tot 3,2 en 4,6 Amir vooruit (was 1,2 en 2;
  `NAN_FIX.reis`) en begint vanaf 2,2 Amir. Vlak voor Amir stopt hij nog steeds (`vol`). Na de drie draaien hijgt hij uit: elke klap dubbel. Meteen wegrennen bij de waarschuwing werkt nog. De losse
  `haal2` is alleen nog om een speer heen. Test: `--level=4 --deel=wervel`.
- **Vaart** (`ndoFixStap`): hij trekt op, slaat uit de ren vanaf 2 Amir, en glijdt met stof zo'n 0,3 Amir door in zijn aanloop. Hoeft hij niet te slaan, dan remt hij (`rem`, uit de sprongclip).
- **Omdraaien** (`draai`, uit haal4) duurt 0,18 s; pas halverwege wisselt `s.face`.
- **Overgang en veeg** (`ndoFixTeken`): bij een andere houding vervaagt het vorige beeld in 0,11 s, zoals bij Reinier. Achter de kruishaal een boog uit de lijnen van het blad
  (`ndoVeeg`); achter de wervels het vorige beeld vaag, want daar draait het blad om hem heen en klopt een platte boog niet.
- **Een treffer** (`ndoFixRaak`): `geraakt` begint meteen bij de klap (de eerste drie beelden zijn eraf), en hij schuift 0,35 Amir weg (open 0,45). Wankelt hij niet, dan knikt hij en
  schuift hij 0,12, in een slag 0,05. In rust ademt hij zichtbaar.
- Levens, schade, de zakken en de wachttijden zijn gelijk. De haal komt vanaf het begin iets later: 0,83 s tot het eerste raakbeeld bij een middelste wachttijd.
- **Bij een gast** (`ndoGastFix`, `ndoGastBeeld`): `updateNando` draait daar niet, dus het nagloeien, de knik, het ademen en het stof loopt hij zelf af. Zonder dat bleef bij de gast
  zijn vorige houding staan. De velden van `NAN_FIX` staan in `NDO_THUIS` en gaan niet over de lijn. Het anker schuift binnen een slag vloeiend mee (`_ank`), want hij glijdt uit terwijl hij al slaat.
  Test: `mptest.js --nando --deel geest`.
- **Nog niet:** de vechthouding heeft een nieuwe Grok-clip nodig. Tom bouwt later misschien verder aan hem.
- Test: `node tools/nando_gevecht_test.js --level=4 --deel=fix`.

### Zijn zwaard laadt op (`NDO.lading`, Tom, 28-12-2026, overal behalve Test 1 en 2)

Van dit zwaard wordt Golden Opportunity gemaakt, dus je herkent het effect later in je eigen speer (`GS`, `notities/speer.md`).

- De koperen groef in zijn blad gloeit altijd en loopt vol goud (`ndoLaadStap`, `ndoLadingTeken`): in 13 s, in de tweede helft in 9. Raakt hij je
  van dichtbij, dan scheelt dat 2 s, net als bij de speer.
- **Vol:** het hele blad gloeit goud, met het geluid van de volle speer. Zijn volgende daad op 0,9 tot 6,5 Amir is de gouden lichtworp (`s.licht`,
  `worpg`): een lichtversie vliegt dwars door iedereen, zijn eigen zwaard houdt hij. Bukken helpt. Daarna begint het opnieuw.
- Dit vervangt de toevallige lichtworp van de tweede helft; alleen Test 2 heeft die nog. De getallen zijn een voorstel van Claude.
- Test: `node tools/nando_gevecht_test.js --level=3 --deel=lading`.

### De klap en zijn komst (28-12-2026, overal)

- **Hitstop:** jij raakt hem 0,05 s (open 0,09), hij raakt jou 0,07 (`NDO.stop`), met een trilling (`ndoHap`). Solo staat de wereld stil. In Co-op
  nooit: daar hapert alleen de aanval van je eigen Amir, en blijft het beeld van N'dondo staan (`COOP_HAP`, geldt voor elke hitstop in Co-op).
- **Komst** (`ndoKomst`): "Two blades. One grave." met de dreun en de schok van Reinier. In Co-op meteen als hij het level in komt, bij iedereen op volle
  sterkte. Eerst pas binnen 6 Amir, zachter op afstand, en nooit als je hem al eerder raakte. Reinier roept in Co-op nu ook meteen (`reiStemStap`).

## Zijn zwaard, en de speer die ervan komt

Tom, 27-12-2026: een elite vecht met een specialer blad, en van dat blad wordt een speerpunt gemaakt voor een nieuwe speer van Mkuki.
Alle drie de ontwerpen blijven bewaard; **we beginnen met A**.

| ontwerp | wat | Grok |
| --- | --- | --- |
| **A, blad met koper (nu)** | breed blad, koperen groef, twee haken aan de voet | 9ddfc822-cf2e-466f-aec0-b558e1c34610 |
| B, kromme kling | zwart staal, rode driehoekjes, twee happen eruit | 16766469-5ea8-4f10-937b-811b40fd46e1 |
| C, vlamzwaard | golvend blad met een open gleuf | 1752af96-451a-4a11-98d0-442a8ff4c3e7 |

- `enemies/nando/bron/blad/proef_<ontwerp>_zwaard.png` en `_speer.png`: los en doorzichtig, punt naar rechts bij het zwaard.
  **Proef**, geknipt uit schermbeelden. Voor het spel opnieuw knippen uit de originele Grok-bestanden (`nando_grok_origineel.zip`).
- De schacht van de speer is in code opgerekt (kaal stuk hout); Grok tekent hem te kort. Bij B is het speerblad korter dan het zwaard.
- Maat in de tool: het zwaard is 148 px lang op een N'dondo in een beeld van 640 breed (zijn oude mes was 90). De greep ligt in zijn vuist op
  0,80 (A), 0,835 (B) en 0,825 (C) van de lengte, gemeten vanaf de punt.
- De speer is **Golden Opportunity** (Tom, 27-12-2026; zie `notities/speer.md`): hij werkt al in Co-op en Test 114, en Duka maakt hem van
  het zwaard dat N'dondo laat vallen (hieronder); hij is niet te koop.

### Van Brother's Blade naar Golden Opportunity, bij Duka (`DZWAARD`, gebouwd 27-12-2026)

Het zwaard heet **Brother's Blade**. N'dondo laat het **heel** vallen, en Duka breekt het en maakt er de speer van. Duka doet dit
voorlopig, tot er een smid is. Het is de reeks van Kovu (`DKOVU`, `notities/stad.md`: dezelfde clips, dezelfde rij, overslaan, wachten en
netwerk) met andere wapens.

- **Welke reeks het is** volgt uit het wapen van wie hem krijgt: `dukaKovuZ(p)` (een speerspeler: het zwaard), `dukaKovuNuZ()` voor de
  lopende, `dukaKovuDing()` voor wat ik kan geven. Er gaat dus niets extra over de lijn.
- **Onderweg:** in de kist en bij het rollen heet het nog `speer` (`x.s`, `w.speer`, `BUIT.speer`), in de tas is het `zwaard`
  (`buitZwaardGeef`, `buit_zwaard`, `INV_DING.zwaard`). Op de grond is `{ speer }` het zwaard en `{ gouden }` de speer zelf. Wie het zwaard
  of de speer heeft, telt als "heeft er al een" (`lrolHeb('speer')`).
- **Bij de toonbank:** E, dan Shop of "Give Duka Brother's Blade". Zijn al je speerplekken al van een speciale speer, dan neemt hij het niet
  aan (`dukaKovuGeef`) en zegt de melding hoe je plek maakt: een speer verkopen of het Extra spear slot kopen (heb je dat al, dan alleen
  verkopen). Aan het eind geeft `buitSpeerGeef` de speer.
- **De reeks:** clip 1 en 2 met het zwaard, geen vertelclip, dan clip 3. Zijn regel (`DKOVU.stem.blad`, `sounds/duka/brothersblade.mp3`, 8,6 s)
  begint `DZWAARD.zeg` s in clip 2 en is net uit als het breekt.
- **Het breken is in code** (`dukaZwaardBlad`): twee klappen op de pieken van `sounds/kovu/breek.mp3`, de greep rolt weg, de schacht schuift
  tegen het blad en het goud loopt vol. In zijn hand en in de vlucht tekent `dukaGoudenTeken` de speer met het blad vol goud. Het licht, het spoor en
  de vonkjes zijn goud in plaats van groen.
- **Art:** `design/speer/gouden/zwaard.png` en `zwaard_icoon.png`, uit `bron/zwaard.png` met `tools/gouden_speer.py`.
- **De stem** is nieuw ontworpen. De oude stem "Duka" is van voor de betaling en staat niet meer in het account, dus deze regel klinkt anders
  dan zijn andere. Het origineel `sounds/duka/bron/brothersblade_bron.mp3` begint met een nieuwe versie van zijn groet.
- **Nakijken:** sandboxknop **Duka: Golden Opportunity**, `node tools/duka_zwaard_test.js [map]` en `node tools/mptest.js --zwaardduka --spelers 2`.

## N'dondo in Co-op en Survival (gebouwd, 27-12-2026)

Het voorbeeld is steeds Reinier (`notities/multiplayer.md`, "Reinier in Survival"). Hij komt in Survival solo en Co-op op Kofara, the Broken
Tower, Ishmul en The Raid; **niet** in The Heist (de konvooien zijn vooraf gemeten) en The Arena (vaste levels), en niet in de episodes.

- **De lobby:** `MP_SOORTEN` met `uit: true`, dus standaard uit zoals Reinier (keuze van Claude). Staat hij aan, dan ziet alleen de designer als host het vinkje "Brother's
  Blade drops for sure, once per game (designer)" (`mpZekerVink`, nagekeken in `mpStart`; `speerZeker`, `buitSpeerKans`, `C.speerGegeven`). Beide elites staan in `MPC_ELITES`.
- **De trekking** (`mpcElites`, `mpcReiKnikker(k)`): als Reinier: in ronde 6 altijd, daarna 2 op 6 uit zijn eigen zak,
  150 punten en 15 goud (`MPC.nando`). Alleen neemt hij 7 gewone spawns in (`telt`, Tom, 28-12-2026; was 5, zoals Reinier nog steeds): op Normal
  komt hij tot en met ronde 7 dus alleen. De formule van de arena (`arnRondePunten`) rekent hem nog als Reinier. Staan ze allebei aan, dan komt er hooguit een elite per ronde en
  leven er nooit twee: wie moest wachten komt de volgende ronde (`C.eliteWacht`). Dat is een keuze van Claude; `MPC.elitesSamen` op `true` laat ze samen.
- **De kist** (`buitRol('nando')`, `k.loot.nando`): N'dondo's Chest, met dezelfde inhoud als die van Reinier maar zonder bijl en briefje, en soms
  Brother's Blade (`BUIT.speer`, 3 op 20, tot 31-12-2026 2 op 10, alleen als iemand met de speer meespeelt die het zwaard of Golden Opportunity nog niet heeft). Het team rolt erom (LROL, `w.speer`).
  Kan niemand het (meer) dragen, dan houdt het de winkel niet tegen (`buitLeeg`). Een gast meldt met `tasHeb` (`go`) of hij hem heeft. In Test 2 valt er niets.
- **Het beeld van zijn kist** (28-12-2026, `KIST.nando`, gekozen met `kistSoort(k)` op `loot.nando`): de bouw van Reiniers kist, in rood en zand met koperen
  lijnen, een slot in de vorm van de greep van Brother's Blade, zijn blauwe sjerp eromheen en twee werpmessen erachter. 0,56 Amir breed (Reinier 0,8; Tom vond 0,66
  te groot). `design/kist_nondo/`, geknipt met `tools/kist_nondo_knip.py`. Grok: dicht 23f578b8-b9e7-4847-82ae-19f7d712eb7b, open
  0a1d1b62-4282-4a20-b6d5-e4b9a06c8263 (edit van de dichte), gesprek 3c8cfd9c-7dbd-44e8-9559-e8c88a80df90. De jpg's in `bron/` zijn 1 op 1 uit de browser
  overgenomen; de echte originelen heeft Tom in `nondo_kist_grok_origineel.zip`. Testen: `node tools/kist_nondo_test.js`.
- **Het zwaard gaat naar Duka** (hierboven), die er Golden Opportunity van maakt. De speer is niet te koop (Tom, 27-12-2026).

### Hoe het over de lijn gaat

- **De host denkt**, met de stand van zijn doel in de globalen (`mpcWissel`). Velden met een `_` en die in `NDO_THUIS` blijven bij hem. Lees je een
  speler die niet het doel is (een worp, een grondklap, vuur), geef dan zijn plek mee: `ndoLeest(s, px)`, `ndoMijnX()`.
- **Zijn beeld is een klok:** `s.kl` (`ndoKl`: animatie, beeld, tijd, slagnummer, tempo, anker, schaal). De gast laat hem daartussen zelf lopen
  (`ndoGastBeeld`), met de geluiden en de worpen op hetzelfde beeld. Een geluid zonder beeld gaat via `ndoRoep` (`s.roep`). Ver weg klinkt hij zachter (`ndoHoor`).
- **De aanloop** (`s.wind`: slagnummer, beeld, seconden): de gast weet bij het begin van de slag al waar en hoe lang hij wacht, en telt dat zelf af. In `s.kl` staat hoe
  lang de host al wacht, om bij te sturen. Zo valt er niets te haperen als er een bericht wegvalt.
- **De uitval** (`ndoGrens`, het laatste getal van `s.kl`): hoe ver hij nog kan, tot vlak voor zijn doel of tot een rots, ravijn, poort of rand. Zonder dit schoot hij bij de gast
  tussen twee berichten te ver door en veerde hij terug.
- **Open** (`s.adem`, 1 of 0): `worpOpen` blijft bij de host, want die is soms Infinity en dat wordt `null` in JSON. **Wat de gast zag telt:** sloeg of gooide hij toen hij N'dondo
  open zag, dan gaat dat mee met zijn treffer (`od`, `ndoOpenNu`, `ndoGastOpen`) en telt hij dubbel, ook als zijn speer pas later aankomt. Zo'n speer ontwijkt hij niet (`o` in `ndoJ`).
- **De lading** (`s.ladK`: volgnummer, stand): de gast telt zelf door; de host stuurt alleen bij elk kwart, een treffer, vol en leeg, zo'n vijf keer per lading. Raakt zijn zwaard
  een gast, dan meldt die dat met `ndoL` en haalt de host de 2 s eraf.
- **Ieder beslist zelf of hij geraakt wordt** (`ndoCoopStap`): het zwaard en de worpen tegen je eigen Amir, zodat rollen, bukken en blokken klopt met
  wat je ziet. Raakt een mes iemand, dan valt het bij iedereen (`ndoV`). De poort en de wachter van The Raid gaan in het ritme van de anderen (`raidPoortStap`, `dwKlapStap`), en daar gooit hij niet.
- **Hij leest ook de gasten:** hun speer (`ndoJ`), hun grondklap (`ndoG`) en hun vuur (`vk`). Ontwijkt hij, dan hoort die gast dat met `ndoO`, zodat zijn
  speer of golf er ook bij hem langs gaat (`ndoGemist`).
- **Het beeld staat nooit stil** door een treffer op hem, en de schok is alleen voor wie raakte.
- **Hij komt binnen rennend** (`s.nader`) tot hij je ziet. Sta je meer dan `NDO.niveau` Amir hoger of lager, dan slaat en gooit hij niet: hij wacht eronder.

Testen: `node tools/mptest.js --nando --spelers 2 --kaart ishmul --soorten nando,slang` (met `--deel vecht`, `slaat`, `raak`, `ontwijk` of `kist` een stuk;
met `--stokken gast` de grondklap van een gast en de kist met maar een speerspeler).

De timing van Test 3 bij de gast: `--deel aanloop`, `hijg`, `lading`, `buk` en `meet` (`nandoTempoProef`; `--net 60,25,0.03` bootst een echte lijn na, het derde getal is een kans).
Survival solo en de sandbox: `node tools/nando_survival_test.js [map] [--kaart=dye,toren,ishmul,raid,sandbox]`, ook zijn uitval en sprong langs het hele level (ravijnen,
galerijen, de poort). Draai hooguit twee mptests tegelijk.

**Gemeten, nog niet aangepast (28-12-2026):** levens die hij per keer hijgen verliest, van zijn 14, als iedereen naast hem staat en blijft slaan. Een klap maakt het hijgen korter
(`hijgRaak`), maar met meer spelers vallen er meer klappen in.

| wapen | 1 speler | 2 spelers |
| --- | --- | --- |
| speer | 2 tot 4 (gemiddeld 2,9) | 3 tot 5 (gemiddeld 4,0) |
| stokken | 4 | 6 tot 8 (gemiddeld 7) |

**Nog aan Tom:** is het hijgen met de stokken en twee spelers te sterk; standaard aan of uit en mogen N'dondo en Reinier in dezelfde ronde?
