# De arenameester (AM), Stad 19

Zijn naam is **Mfalme Mchanga** (Swahili: koning van het zand), met eronder klein "Arena Master" (`AM.naam`).

Een oude kampioen (Grok 4cd421f8: witte baard, kaal, litteken, rood mouwloos gewaad over een crème hemd, gouden
kampioensband met bronzen gesp, luipaardvel over de schouder). Ontworpen en geanimeerd in Grok Imagine op 12-12-2026,
zijn stem is "Amir - Arena Master" in ElevenLabs (Swahili-accent).

## Bestanden

- `karakters/arenameester/<set>/<set>_NN.png`, 12 fps, uit `tools/arenameester_knip.py` (met `--blad bestand` een
  contactblad; `AM_CACHE=map` bewaart de gekeyde beelden voor een tweede run). De maten per set staan in `am.json` en
  in `AM.sets` (overnemen als je opnieuw knipt).
- De bronnen in `karakters/arenameester/bron/`: `clip_grok_b6658c9e.mp4` (omdraaien, met de rug als beginframe
  `plaat_grok_80b57c7d.jpg`), `69ec5b36` (praten), `adcf7717` (toespraak), `d4941513` (weglopen, op de plek),
  `2873a657` (lachen), en het ontwerp `plaat_grok_4cd421f8.png`.
- Zijn stem in `sounds/arenameester/`: groet1, groet2, kort1, kort2, aankondiging, lach_lang (bij het aannemen; lach_kort
  staat erbij), succes, win, verlies. Het publiek (ElevenLabs Sound Effects, 12-12-2026): `publiek_loop.mp3` (geroezemoes,
  10 s, als naadloze lus via de AudioContext onder het hele level, `amPub`) en `publiek_juich.mp3` (na de aankondiging en
  bij een gewonnen ronde, `amJuich`). Getrimd en genormaliseerd zoals in de skill elevenlabs-stemmen.

Het hoofd is in het knipscript 12% vergroot (`KOP`, `kop_groter`: de kruin boven het midden van de romp, het hoofd met
baard vergroot om de hals), net als bij de stadswacht: anders was het naar verhouding kleiner dan bij Amir en de cast.
Onder zijn voeten een zachte contactschaduw (`AM.schaduw`) plus de ellips die van de zon af schuift (`zonEllips`).

## Sets

`rug` (lus), `draai`, `idle` (lus), `praatIn`, `praat` (lus), `lach`, `spreekIn`, `spreek` (lus), `loopIn` (de draai naar
rechts op dubbel tempo, op de plek), `loop` (lus, op de plek: de code schuift hem).

Overgangen (12-12-2026, Tom: "hij verplaatst te veel"): de omdraai-clip stond na het schalen 14 doekpixels naast de andere
clips; `AX_EXTRA` in het knipscript zet hem op hetzelfde anker (gemeten met de beste schuif van het silhouet op elke naad,
nu overal 0). De weg terug uit praten en spreken wacht tot de lus rond is (`amNaLus`), want de lus begint in de pose waar
de inzet eindigt. Elke wissel heeft daarnaast een crossfade van `AM.xf`. De lange lach speelt de lachbeelden heen en weer
(`AM.lachPing`) tot zijn stem klaar is. `praatUit` en `spreekUit` zijn de inzet achterstevoren (`AM.uit`). De frames kijken naar
links; `flip` spiegelt hem naar rechts. De lengte telt van zool tot kruin (`AM.fig` 420), `AM.tall` 1,16 Amir.

## Het verloop (`am.fase`)

`wacht` (rug) -> `draai` zodra hij in beeld is en het level 1 s speelt, met een korte groet -> `idle` met het praatteken (`PRAAT`, zie notities/praatteken.md; dichtbij "[E] Talk")
-> E: `groet` (groet1 de eerste keer, daarna groet2) -> E: `vraag` (de uitdaging in pagina's, dan het keuzemenu, zie
hieronder) -> Fight!: `lach` -> `spreek`
(de aankondiging, armen wijd) -> `weg`: hij loopt naar de linker zijpoort (`AM.zij`, het hek gaat open en achter hem
dicht, via `arnLift('l')`) en wenst succes; de beestenpoorten takelen op (`AM.poortNa`, de linker pas als hij erlangs
is) en uit elke poort komt een hyena die uit het donker vervaagt (`amIn`) -> `vecht` -> alle drie dood: `gewonnen`
(de win-regel als ondertitel, "Round won!", de poorten zakken dicht) -> na `AM.terugNa` s `terug` door de zijpoort ->
`idle`. Sterft Amir in het gevecht, dan de verlies-regel. `arnReset` (R, opnieuw) zet alles terug.

## De toeschouwers op de looprand (`ARN_VOLK`, Tom, 28-12-2026)

De zeven grote mensen op de looprand (de tweede ring) zaten in de plaat en bleven in het gevecht staan waar Amir loopt. Nu halen drie
lapjes ze eruit (`bres_volk.webp`, `volk_l.webp`, `volk_r.webp`; `ARN_META.bresVolk` en `.volk`) en staan er levende figuren: drie
mannen met een zak (beelden van `DRP`), drie waterdraagsters (`WD`) en een kind (`KIND`), omgekleurd in `arnVolkKleur`. Zodra Amir de
uitdaging aanneemt (`am.fase` in `ARN_VOLK.fases`) lopen de mannen en het kind naar links en de vrouwen naar rechts, achter de zijpoorten
weg (ongeveer 9 s, de aankondiging duurt langer; begint de ronde meteen, dan `haast`). Ze komen terug als de arenameester terugkomt.
Met een bres staan de middelste drie ernaast (`bres`). Het publiek op de tribune blijft in de plaat; in de lege arena staat niemand.
Ieder rekent ze zelf in Co-op, er gaat niets over de lijn.

## Het gesprek (13-12-2026)

Staat Amir bij hem in `groet` of `vraag`, dan praat hij in het venster onderin (`amPaneel`, `AM_PANEEL`: zijn portret, zijn
naam, de tekst); de actiebalk gaat zolang weg. Hoe games dat doen en wat Tom koos:

- **De tekst bouwt op** (`AM_TK`, `amTkZet`, `amTkN`): letter voor letter, `cps` per seconde, met een stilte na een komma of
  een punt. Een regel met stem loopt gelijk met de stem (de laatste letter op `stem` van de duur). Dat geldt voor alles wat
  hij zegt: in het venster, in zijn wolk (`kivWolk` met een vijfde argument) en in de ondertitel van de tribune. De ballon en
  de ondertitel hebben meteen hun volle maat, de tekst schuift niet.
- **E maakt af, dan verder** (`amVerder`): de eerste E zet de hele regel neer, de volgende gaat door. Na de groet wacht hij
  op E (een knipperend driehoekje rechtsonder); verder gaan kapt zijn stem af (`amStil`).
- **De uitdaging in pagina's** (`AM.tekst.vraag`, in Co-op `vraagCoop`, alleen tekst). Hij verraadt niet wat er komt (Tom).
- **Het keuzemenu** (`AM_KEUZE`, `amOpties`, `amToets` in de keydown, voor het pauzemenu): pas als de laatste pagina er
  helemaal staat. Not yet boven, Fight! (Co-op: Ready!) onder, de cursor begint op Not yet, dus E spammen zegt nee.
  Pijltjes of W/S kiezen, E, Enter of spatie bevestigt, maar pas na `blok` s (het menu komt in die tijd op). Esc is altijd
  Not yet (`amNee`: `AM.tekst.nee` in zijn wolk, terug naar `idle`). Zolang het menu staat loopt Amir niet; tijdens de
  tekst kan hij weglopen (verder dan `AM.weg`: terug naar `idle`).
- In Co-op is Ready een keuze, geen wissel: nog eens E op Ready doet niets, Not ready (dan bovenaan) zet je terug en
  sluit het gesprek. Ben je al Ready, dan opent E meteen het menu met de stand (`arnVraagTekst`).
- Voor de tests: `amKies(1)` kiest meteen Fight! of Ready, `amKies(0)` Not yet.

De beestenpoorten zitten in de plaat zelf; `amPoortTeken` (in `arnTeken`) knipt de boog uit (een halve ellips op een
rechthoek, `AM.poort`), vult hem met het donker van de gang en tekent het hek uit de plaat erover, omhoog geschoven.
Hyena's kunnen in de arena niet voorbij de zijpoorten (`hyMove`).

Testen: `node tools/arenameester_test.js [uitmap]` speelt het hele verloop en maakt schermafdrukken. De looprand haal je
in Stad 19 via drie richels (22-12-2026), en met de knop Breach val je er door een bres weer af (`ARN_BRES`, zie "Twee lagen" in
`notities/multiplayer.md`). Voor hem en zijn ronde maakt dat niets uit: hij en de hyena's blijven op de arenavloer.

## In Co-op (ARN_COOP, 13-12-2026)

Dezelfde arena en dezelfde Mfalme Mchanga zitten als strook in Co-op op Ishmul; de uitleg van de reeks (de Water Court, het
ritme, de rondes, de berichten) staat in `notities/multiplayer.md`, "De arena van Ishmul". Wat er aan hem anders is (`amCoop()`):

- E bij hem: het gesprek zoals hierboven, met Ready! in het menu (`arnKlaarDruk`). Pas als iedereen Ready is (de host telt, `arnK`) begint ronde 1 met de lach, de toespraak en zijn
  wandeling, bij iedereen tegelijk (`arnR`). Zijn wolk zegt hoeveel er Ready zijn (`arnVraagTekst`).
- Hij beslist niets meer zelf: geen eigen win-telling, geen verlies-regel, en uit een beestenpoort komt wat de host in het plan
  heeft (`amPoortStap` roept `arnSpawnPoort`; bij een gast alleen het hek). Ronde 2 en 3 opent hij vanaf de tribune: de banner,
  het juichen en dan elke poort op zijn tijd (`am.coopNa`, `ARN_COOP.poortNa`). Na een gewonnen ronde komt hij niet terug
  (`terug` alleen buiten Co-op); de banner zegt "Round won!" met "Round n of 3", na de derde "Arena conquered!".
- Wat uit een poort komt vervaagt uit het donker (`amIn`), nu ook slangen en fosfor; de chasers vervagen in `ARN_COOP.chaserIn`.
- De banner staat in Co-op lager (0,3 van het scherm), onder de balk met de ronde en het goud.

## Open

- Hij spreekt het publiek toe naar de kant van Amir.
- Tussen de rondes in Co-op roept hij zonder stem (geen nieuwe voice files voorlopig): alleen de banner en het publiek.

## Het raam van de linker zijpoort (13-12-2026)

Op verzoek van de opdrachtgever: is de arenameester door de linker zijpoort weg, dan komt hij na `AM.raam.na` seconden
in het raam van die zijpoort zitten (infaden in `AM.raam.in`) en kijkt hij het gevecht. Bij een gewonnen ronde praat hij
daar (de set `praat`), en zodra hij terug de arena in loopt (fase `terug`) verdwijnt hij uit het raam (`AM.raam.uit`).
De gevel `poort_l_gevel6.webp` heeft op die plek een gat; `amRaamTeken` tekent er in `arnVoorTeken` de donkere kamer,
de meester (gespiegeld, iets donkerder) en de schaduw van de latei achter, en de gevel legt het kozijn en de dagkant
erover. De plek komt uit het tooltje Zijpoort raam plaatsen (artifact in claude.ai): anker `ax`, `voet`, schaal `k`, alles
in pixels van de gevel (607 x 964). De gevel bak je in `/home/claude/pano/luik/` (basis_l.png met het lege raam uit Grok
ec7bd41b), niet in de repo.

## De les: The Snake Pit (AM_LES, 13-12-2026)

Alles is ook in het Nederlands (`tz`). Een nieuwe regel erbij: ook de zin in `TAAL_NL` zetten, zie The Snake Pit in `notities/taal.md`.

Op verzoek van Tom (regel 3: toestemming gegeven, de opzet en de teksten met hem afgestemd). `AM_LES`, `amLesS`, `amLesLv`,
`amLes`, `amHoog`, `amLesBouw`, `amLesOpen`, `amLesPraat`, `amLesKies`, `amLesE`, `amLesNee`, `amLesSpawn`, `amLesStap`.
Het level: `arenaMeester: {arena, les: 'slangen'}` (TUT_3, onder Rites of the Hunt).

- **Waar hij staat**: boven op de looprand, helemaal links (`arena: 700`), getekend op de hoogte van de looprand (`amHoog`).
  Geen rug en geen omdraai: hij begint in `idle` en houdt Amir in het oog. Geen raam, geen wandeling, geen publiek.
- **De lege arena**: `arenaPlaat.leeg` tekent `design/arena/achter4_leeg.webp` (`arnAchter`), zonder publiek en zonder de
  mensen op de looprand, uit `tools/arena_leeg.py` (weggerekend, geen Grok: per rij de steenkleur, op de looprand de keien
  ernaast; de kraampjes en bogen blijven). In de lege arena geen geroezemoes en geen gejuich (`arnLeeg`).
- **Het gesprek**: hetzelfde venster en hetzelfde keuzemenu als hierboven (AM_KEUZE, cursor op Not yet), maar van overal:
  zolang hij vraagt geldt `amBij` overal. De pagina's en de keuzes komen uit `amLesS.pag` en `amLesS.keuzes`
  (`amPaginas`, `amOpties`); het menu kan meer dan twee rijen hebben, dan wordt het venster hoger en kiezen de pijltjes
  een rij omhoog of omlaag. Na `AM_LES.begin` s begint hij vanzelf: de eerste keer de intro en de eerste hyena (zie "De vier dieren"), met gewonnen
  rondes de keuzelijst (`amLesRondes`: Not yet en elke ronde tot de eerste die je nog niet won, met "(new)").
- **Een ronde**: elke slang heeft een kaart in plaats van Ready? (zie "De kaarten"). Start roept "Open the gate!" (als ondertitel als hij buiten beeld staat, `amOndertitel`), de banner noemt
  de slang, en de poorten uit `AM_LES.rondes[r].uit` takelen op; uit elke poort komt de slang (`amLesSpawn`, zoals
  `arnSpawnPoort`, uit het donker met `amIn`) en het hek zakt na `AM_LES.dicht` s weer dicht. Ronde 1 een Nightfang (`zwart`)
  uit het midden, ronde 2 twee Moonwind Vipers (`knock`) uit het midden en links, ronde 3 een groep van drie Stoneglow
  (`fosfor`) uit het midden. Slangen blijven tussen de zijpoorten (`arnVijandKlem`, ook in de les).
- **Gewonnen**: alles dood is Round won! (de laatste: Snake Pit conquered!, en het vinkje met `tutGehaald(TUT_LEVELS.indexOf(TUT_3))`), de ronde telt
  in `AM_LES.sleutel` (localStorage), en na `wonNa` s de winregel en de keuzelijst: dezelfde slang, de volgende, of een eerdere.
- **Dood**: geen doodscherm (`amirSterf` en `neerStap` slaan het over). Na de val (`doodNa` s) een `restart`; `amLesBouw` houdt
  de ronde vast en hij zegt "Don't worry, little one. Try again!" met meteen Ready?, en de kaart van die slang als rij in het menu.
- **Not yet of Esc**: hij wacht; onder hem (binnen `AM.bij`) praat E weer (`amLesE`). Tijdens een ronde is E voor je speer.
- De teksten staan in `AM_LES.tekst` en per ronde in `AM_LES.rondes` (Engels, in zijn stijl). Hier verraadt hij wel wat er
  komt: het is een les (de regel "verraadt niets" geldt voor de uitdaging van Stad 19).
- Testen: `node tools/slangles_test.js [uitmap]` (het menu, de kaarten, het verloop, de dood en de keuzes, met schermafdrukken).

## De vier dieren voor de slangen (AM_LES.dieren, 28-12-2026)

Op verzoek van Tom: voor de slangen eerst vier losse rondes, telkens een dier, zodat je ze los leert verslaan. `amDierGedaan`,
`amDierRondes`, `amDierPoort`, `amDierSpawn`, `amDierVang`, `amDierStap`, `amDierKniel`, `amDierVast`, `amDierSpeer`. Alleen tekst, geen stem.

| ronde | dier en poort | ervoor |
| --- | --- | --- |
| 1 The Hyena | hyena uit het midden | de kaart |
| 2 Hyena: another gate | hyena uit de verste zijpoort (`'zij'`) | Ready?, met de rij How to beat it |
| 3 The Scorpion | schorpioen uit de verste poort (`'ver'`) | de kaart |
| 4 Scorpion: up close | schorpioen uit de dichtstbijzijnde poort (`'dicht'`) | Ready?, met de rij How to beat it |

- **De kaart** (`DIERKAART`, `dierKaartToon`, `amRondePraat`, teksten in `AM_LES.kaarten`): hoe je het dier verslaat staat op een kaart
  in de stijl van het laadscherm van The Back Streets, niet meer in de zinnen van Mchanga. Links het dier voor een beestenpoort, uit
  zijn eigen sprites (de hyena altijd op volle grootte, de schorpioen zonder magenta rand, `dierKaartRand`), rechts vier manieren met
  hun toetsen. De speler kiest zelf. Bij een ronde met `kaart: true` komt hij na het verhaal in plaats van Ready? (`amLesS.naKaart`),
  anders staat hij als rij in het menu. Start of Enter begint (de eerste halve seconde niet), E en spatie doen niets, Escape is Not yet.
- **Volgorde**: nieuw begint met de intro en dier 1. Pas na dier 4 komen de slangen (`tekst.slangen` voor de eerste Nightfang).
  Wie al een slang haalde hoeft niets: alles staat open, de dieren achter de keus **The beasts** (hooguit vijf rijen per lijst).
- **Opslag**: `AM_LES.dierSleutel` (`amir.dierLes`, 0 tot 4), alleen op het apparaat. **Nooit via `slangZet`**: `slangSync` stuurt
  alles daaruit naar de Sheet en het Apps Script kent geen andere namen. De dieren geven geen vinkje en geen Challenge.
- **Niet dood**: `amirSterf` vraagt eerst `amDierVang`. Fase `opnieuw`: het dier vervaagt, Amir zakt door zijn knieen (de eerste
  beelden van NEER, heen en terug), de speer is meteen terug en niets vliegt nog, de levens lopen vol en dezelfde ronde
  begint na 3,4 s of langer (naar de lengte van de regel) zonder menu. Een tweede klap telt niet. Vallen Amir en het dier in
  hetzelfde beeld, dan is de ronde gewonnen. Keer 1 alleen de roep, daarna om de beurt een van de twee `tips` van dat dier
  (`AM_LES.kaarten`, samen dezelfde vier manieren als de kaart), en vanaf keer 3 is het dier
  ook lichter (`AM_LES.val.lichter`: langer bevriezen of dreigen, trager rennen); dat zegt hij niet.
  De slangen en de Challenge houden hun eigen regel (restart).
- **In de arena**: TUT_3 heeft `hyOmkeer`, anders rende de hyena de les uit en telde dat als gewonnen. Een schorpioen stopt nu
  tegen de zijpoort (`scpBlocked`); zonder dat rende hij in `arnVijandKlem` eindeloos op zijn plek. De lijken van de hyena's
  en de schorpioenen vervagen tijdens het gesprek (`lijkA`).
- **Nagemeten** in dit level, afstand hart op hart (28-12-2026, headless op zo'n 20 beelden per s, twee of drie keer per afstand):

| | hyena, terwijl hij rent | schorpioen |
| --- | --- | --- |
| springen | vanuit stilstand van 340 tot 200 px, rennend naar hem toe van 430 tot 260 | in de charge, rennend naar hem toe van 700 tot 470 px; vanuit stilstand alleen rond 430. Over de gestrekte staart terwijl hij nog stilstaat (vlakbij): altijd geraakt, want dan chargeert hij pas |
| rollen | op elke afstand | in de charge op elke afstand |
| werpen | nooit raak, de speer gaat over hem heen | vanaf 1050 px; op 950 en 800 mis, want hij ziet je op 900 en strekt zijn staart voor de speer er is. Wie net gechargeerd heeft en weer loopt is al vanaf 740 te raken |
| lage zwaai | van 425 tot 215 px | in de charge van 580 tot 370 px, op 315 te laat; en in de rust erna tot 230 px |
| steek | van 425 tot 275 px, op 230 te laat | alleen met de staart nog omhoog, dus niet in de charge |

## De kaarten van de slangen (28-12-2026)

De drie slangen hebben dezelfde kaart als de dieren (`DIERKAART`, `AM_LES.kaarten.zwart`, `.knock` en `.fosfor`), dus de hele arena
gaat hetzelfde: eerst het verhaal, dan de kaart, dan het gevecht.

- **Wanneer**: elke slangenronde heeft `kaart: true`, ook als je een les opnieuw kiest: het zijn drie verschillende slangen en Enter
  slaat hem over. Na een val staat hij als rij in Ready? (`amLesVechtKaart`). Bij meer dan een slang heet de kop en de rij "How to beat
  them" (`meer`, `amKaartKop`). De Challenge heeft geen kaart: daar komen de slangen door elkaar en ken je ze al.
- **Het beeld**: de spelsprites (255 bij 140 px) zijn wazig op deze maat. `tools/slang_kaart.py` haalt daarom dezelfde slang op volle
  grootte uit zijn clip naar `enemies/slang_kaart/` (drie vellen, samen zo'n 900 kB, alleen in deze les geladen). `groep` zegt wie waar
  staat, `slang.lus` in welke volgorde de beelden spelen. De Stoneglow maakt het spel zelf uit het zandvel (`fosforMaak`), en aan het
  eind van zijn lus worden ze samen even steen: het trucje.
- **Alleen wat werkt**, drie manieren en geen vier. **Nagemeten** in dit level (headless, zo'n 20 beelden per s, hart op hart, 2 tot 5 keer):

| | Nightfang en Moonwind Viper | Stoneglow |
| --- | --- | --- |
| rollen | door het gif als het zo'n 230 px weg is, dan rennen en steken: Nightfang 5 van 5 zonder schade, twee Moonwinds 5 van 5 zonder duw | als ze bijten: 15 s lang geen beet |
| werpen | ze blijven op zo'n 640 px staan, daar vliegt de speer over ze heen (ook op 700); van 950 tot 1450 px raak, op 850 meestal. Een slang die nog aan komt kruipen: 0 van 2 op elke afstand | ketst af |
| steek | tot 330 px, ze bijten nooit terug; dwars door het gif lopen kost een klap of een duw | kan zonder trucje, maar kost een beet; bij steen 3 van 3 zonder beet |
| lage zwaai | tot 250 px, niet op 290; zonder voordeel boven de steek, dus niet op de kaart | als ze steen zijn ook 2 van 2 |
| lopen, bukken, springen | van hem weg lopen: 0 van 4 geraakt; naar hem toe 3 van 4; stilstaan 4 van 4; bukken en springen wisselend, dus geen tip | bukken met je gezicht naar ze toe zodra ze komen: alle drie steen. Met je rug toe of al gebukt voor ze komen: gebeten |

  De duw van de Moonwind brengt je van 640 naar 1230 px: ver genoeg om te werpen.

## De Challenge van The Snake Pit (14-12-2026)

Op verzoek van Tom. `AM_LES.challenge`, `amChPlan`, `amChKeuzes`, `amLesHoofd`, `amLesRondeStart`, `amLesRondeKlaar`, `amChOpen`.

- **Open** zodra alle drie de lessen gehaald zijn (`amChOpen`; de designer altijd). Dan vraagt hij niet meer welke slang maar
  "A lesson, or my Challenge?" (`amLesHoofd`): A lesson geeft de lijst van de lessen, The Challenge zijn uitleg (`tekst.ch`) en
  Easy, Normal en Hard (`amChKeuzes`; Hard met "(title: Snake Stiller)", gehaald met een vinkje). Net na de laatste les zegt hij
  dat de Challenge open is (`tekst.chOpen`), de banner ook.
- **Drie rondes**, de slangen uit knikkerzakken (regel 16, `kivZak` met een eigen naam per zak, `amChPlan`):
  - Easy: een poort, elke ronde een andere soort, uit een zak voor de hele Challenge (zand, zwart, knock, fosfor; drie van de vier).
  - Normal: twee poorten, per ronde een verse zak van de vier soorten, dus twee verschillende.
  - Hard: alle drie de poorten met de drie gevaarlijke (zwart, knock, fosfor), en elke ronde loopt een zandslang mee uit een van
    die poorten (vier slangen; Tom: de zandslang komt niet alleen in Hard, wel met een ander mee).
  - Een groep Stoneglow telt als een slang en komt hooguit een keer per ronde (elke soort zit een keer in de zak van een ronde).
- **Tussen de rondes** (`fase 'tussen'`, `AM_LES.tussen` s): Round won! en "Round n of 3 is coming", dan gaan de poorten weer open.
- **De levens**: bij elke les-ronde en bij het begin van een Challenge weer vol (`amLesRondeStart`, `levensStart`); tussen de
  drie rondes van een Challenge niet, daar neem je mee wat je over hebt (Tom, 14-12-2026).
- **Dood**: terug naar zijn menu (Tom), met `tekst.chDood`. **Gewonnen**: Challenge won!, bewaard (`slangZet('easy')` en zo), zijn
  regel per moeilijkheid (`tekst.chWin`), en weer zijn menu. Hard de eerste keer: de kaart met de titel (`slangTitelToon`).
- **Opslaan op je naam** (`SLANG_OPSLAG`, `slangHeeft`, `slangZet`, `slangSync`): de lessen (`les1` tot `les3`) en de Challenge
  (`easy`, `normal`, `hard`) staan als `slang:<item>` in je bezit in de Sheet (actie `pp_slang`, zie "Het stuk Apps Script" in
  `notities/play-points.md`) en op het apparaat (`amir.slangGehaald`). Bij het begin van het level en na elke winst stuurt
  `slangSync` na wat de Sheet nog niet heeft; zonder verbinding of zonder het script blijft het op het apparaat staan en gaat
  het de volgende keer mee. De titel: zie "Verdiende titels" in `notities/play-points.md`.
- **Door de stad in** (26-12-2026): de vierde keus in zijn hoofdmenu, "Into the Back Streets" (`tekst.stad`), opent de eerste straat die nog niet uit is
  (`wijkSpeel`, `notities/achterbuurten.md`). "How do I get up there?" (`tekst.klim`) legt kramen en luifels uit.
- Testen: `node tools/slangles_test.js` speelt ook de Challenge (Easy helemaal, de plannen van Normal en Hard, dood in Hard, Hard
  gewonnen met de titelkaart).
