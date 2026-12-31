# Slangen

Namen voor de speler (Tom, 13-12-2026, uit The Snake Pit): de zwarte slang is de **Nightfang**, de knockslang de
**Moonwind Viper** (uit het Rwenzara-gebergte, de Mountains of the Moon) en de fosforslang de **Stoneglow**. De zandslang
heet gewoon sand snake. In de code blijven de codenamen (`zwart`, `knock`, `fosfor`).

**Aankijken** (Tom, 13-12-2026, overal): het trucje van de fosforslang (gebukt stilzitten terwijl ze aanvallen) werkt
alleen als Amir de dichtstbijzijnde aankijkt (`fosforKijkt`, in `fosforGroepStap`). Met je rug naar ze toe bijten ze gewoon.

**De lage zwaai op de Stoneglow** (`fosforKets`, `FOSFOR_KETS`, Tom 29-12-2026): hij doodt met opzet alleen de dichtstbijzijnde (bij andere vijanden
raakt een zwaai iedereen in zijn bereik). Op de andere in zijn bereik ketst hij zichtbaar af: een tik, vonken (niet met de stokken) en steengruis. Alleen beeld en geluid, geen
duw: Tom wil dat de andere je na een zwaai nog bijten, dus wie in hun aanval zwaait krijgt er meestal een beet voor terug. Dichtstbijzijnd telt vanaf `playerX()`, niet vanaf `world`: in de
tekenlus is dat het midden van de camera, en dan ging soms de verste dood. Niet bij de golf van de grondklap, die telt wie hij raakt (`gkGeraakt`). Test: `node tools/fosfor_zwaai_test.js`.

**De worp op de Stoneglow** (`FOSFOR.daling`, `fosforDaalt`, `fosforWek`, Tom 29-12-2026): ze zijn klein, dus alleen een speer die duidelijk daalt
raakt. Vanuit stand vliegt hij tot zo'n 900 px over ze heen en valt hij daarna op een van hen. Hooguit een per worp; de andere vallen meteen aan, ook
als ze Amir nog niet zagen. Van steen en bij een vlakke worp ketst hij af. Test: ook in `tools/fosfor_zwaai_test.js`.

## de Mfezi: de zeldzame spugende slang (29-12-2026, `MFEZI`, `k: 'mfezi'`, Test 119)

Mfezi is de Zulu-naam van de spugende cobra (Tom wilde een Afrikaanse soortnaam). Hij is een `spuwer` en gedraagt zich als de
Nightfang, met twee verschillen:

- **Twee stukjes spuug tegelijk** (`MFEZI.spuug`, in `spit`): een laag en snel (0,74 van de vluchttijd van de Nightfang, op zijn benen
  gemikt), een hoog en traag (1,45, op zijn borst). De goo is geel (`v.mfezi`, `gifSoort`) en doet schade zoals die van de Nightfang.
- **Sterke schubben** (`mfeziRaak`, via `enemyTakeHit`): de eerste geworpen speer ketst af met een tik, tuimelende schubben en een witte
  flits, en de speer stuit terug naar Amir. Daarna heeft hij een kale plek (`schubKapot`, `mfeziPlek`) en doodt de tweede worp. De Shield
  Piercer doodt in een worp. Alles wat geen worp is (steek, lage zwaai, stokken, vuur) doodt hem in een klap. Hij telt geen levens, dus
  hij heeft ook geen balk. De Pathfinder vliegt pas door hem heen als hij hem doodt.
- **Co-op**: een gast meldt zijn worp (`wp`) en zijn Shield Piercer (`mz`), de host rekent (`mfeziGast`). De schubben en de tik van een
  worp van een gast ziet nu alleen de host; nalopen als hij in Co-op komt.
- **Beelden**: `enemies/slang1_mfezi/` en `enemies/slang_kop/mfezi/`, omgekleurd met `tools/slang_kleur.py mfezi` (doodframes uit die van
  de knockslang) en `tools/slang_kop.py`. Zijn goo laadt pas met hem mee.
- **Nog te doen**: hij staat niet in de Maker, het Kill Book, het amulet van Bibi Shani en Co-op. Waar hij opduikt en hoe zeldzaam beslist
  Tom. Zijn eigen model krijgt een cobrakap: Toms ontwerp uit Grok (25-09-2026), post `c936412d-6b82-44ba-888e-e64d3d29007a`.
- Testlevels geven een Shield Piercer mee met het veld `piercer: x` (vanaf die x, `spAantal`).
- Test: `node tools/mfezi_test.js [uitmap] [film]`.

## de Mfezi als elite (`MFE`)

Geen slang uit `snakes`, maar een elite in `reinieren` met eigen beelden en gedrag. Zie `notities/mfezi-elite.md`.

## de slang van Brinta (`BRI`)

Geen gewone slang uit `snakes`, maar een vijand in `reinieren` met een eigen gedrag (`briSlangStap`). Alleen zijn beelden (`snk.brinta`,
`enemies/slang1_brinta/`, uit `tools/slang_kleur.py brinta`) komen van de zandslang. Hij heeft geen doodframes, want hij gaat niet dood. Zie `notities/brinta.md`.

## slangen: kleur, zicht en patrouille

`SNAKE_DIRS`, `slangZiet`, `startPatrouille`, `slangSchuif`. De zwarte slang (`k: 'zwart'`) en de knockslang (`k: 'knock'`) zijn spuwers: ze bijten niet maar spuwen gif (`spit`, `updateVenom`), blijven op afstand, draaien om bij een ravijn en volgen je ook buiten beeld. Of een slang een spuwer is beslist `spuwer(s)` (gebruik die, niet `=== 'zwart'`, voor nieuw spuwer-gedrag). De knockslang is jade/violet (`enemies/slang1_knock/`, een recolour van slang1) en zijn goo (`enemies/slang1_knock/venom.png`, `venomKnockImg`, `v.knock` op elke druppel) doet geen schade maar duwt Amir `KNOCK_CELLEN` level-maker cellen terug (`knockVenomRaak`, zet de bestaande `knock`-snelheid); die terugstoot duwt gewoon door, ook een ravijn in of een platform af. Test 43 is het proefstuk

## de dood van de slang

`SLANG_DOOD`, `slangDoodStap`, `slangDoodTeken`, `slangDoodImg`. Een slang die sterft speelt een doodsanimatie uit Grok: de kop zakt weg, de ogen gaan dicht en hij valt plat. De frames staan als `dood_00..16.png` in `enemies/slang1_zand/`, `enemies/slang2_roet/` en `enemies/slang1_knock/`, op een canvas van 380 x 140: het gewone frame (255 x 140) staat erin op x 45, zelfde schaal en grondlijn, omdat het lijk langer is dan de levende slang. Uit dezelfde frames komen twee sets: **gewoon** (14 frames, 83 ms) en **snel** (8 frames, 60 ms, hij klapt meteen neer). Welke, en wat het lijk krijgt, hangt af van de kill (`s.ddSoort`, gezet in het slangenblok van de tekenlus):

| kill | set | op het lijk |
| --- | --- | --- |
| speersteek (`steek`) | gewoon | snee recht, 7 druppels |
| lage zwaai (`laag`) | gewoon | snee dwars, lager op het lijf, 5 druppels |
| worp (`worp`) | snel | geen snee, 8 druppels |
| grondklap (`klap`) | snel | geen snee, 2 druppels |
| stokken (`stok`) | gewoon | geen snee, 1 druppel |
| al het andere (Nyundo, co-op) | gewoon | geen snee, 3 druppels |

De witte flits is de bestaande (`s.flash`). De druppels vliegen van Amir af en blijven als spatjes op de grond liggen. Het lijk ligt `SLANG_DOOD.lig` (3 s) en vervaagt dan in `SLANG_DOOD.vervaag` (0,8 s). Zijn de doodframes er niet (nog niet geladen), dan valt hij terug op de oude dood (wegglijden en vervagen). De fosforslang heeft zijn eigen update en houdt de oude dood.

Hoe de frames gemaakt zijn: een Grok-clip vanaf frame 46 van `enemies/slang1/snakemove.mp4`, gekeyd, het zwevende achterlijf per frame op de grond gezet, geschaald met 0,56 en uitgelijnd op `move_1` (IoU 0,95), daarna omgekleurd zoals `tools/slang_kleur.py` (op de grote clip, dan verkleind, zodat het oog klopt).

## De sis als hij in beeld komt

Een slang sist een keer (`s.hissed`, het element `#hiss` met `music/snakehiss.mp3`) zodra hij in beeld komt, lopend of al
wachtend (`walk` of `wait`). In beeld rekent met de zoom van het level mee: `|s.x - world| < W / 2 / viewZoom() + 40`, net
als de fosforslang. Eerst was het `W / 2` zonder zoom; in een uitgezoomd level (The Snake Pit, `view: 0.8`) kwam een slang
dan pas ver in beeld binnen die grens, en een slang die je met de speer neerhaalde voor hij zo dichtbij was, sistte nooit
(Tom, 14-12-2026).

## Het bloedgeluid bij een treffer

Een slang die geraakt wordt met de punt of de kling (steek, worp, lage zwaai met de speer) geeft een bloedgeluid: een
stuk van `sounds/bloedspuit.mp3` vanaf 0,27 s, met een eigen Audio (`SLANG_BLOED`, `slangBloedSpeel(dood, soort)`). De
hardheid volgt de treffer: een treffer die hem nog niet doodt (met `hpBalk`) is klein, kort, zacht en wat hoger (`raak`);
de dodelijke is langer, voller en harder, per soort dood zoals de animatie (`dood`: de worp, die hem neerklapt, het hardst,
dan de steek, dan de lage zwaai). Niet met de stokken (die geven de houtklap), niet met de grondklap en niet met het mes
(dat weert af). De fosforslang (`fosforRaak`) heeft het niet.

Bij de dodelijke treffer komt daar de laatste sis achteraan (`SLANG_SIS`, `slangSisSpeel`): een slang heeft geen stem,
dus zijn doodskreet is zijn sis (`music/snakehiss.mp3`), maar stervend. Net na het bloed, lager afgespeeld, de toon zakt
tijdens het afspelen verder weg (`preservesPitch` uit) en hij fadet snel uit. Per soort: de worp kapt hem af (0,22 s), de
steek laat hem wegebben (0,65 s), de lage zwaai zit ertussen. Een plof van het lijf als hij neervalt zit er nog niet in.

## de slangenkop eraf (KOP, 27-11-2026)

`KOP`, `kopMag`, `kopZet`, `kopStart`, `kopKind`, `kopBeelden`, `kopRustig`, `kopTraagNu`, `kopStap`, `kopLensPos`, `kopLensTeken`, `kopWereldTeken`,
`kopStompTeken`, `kopZoef`, `kopReset`. Ontwerp van Tom; zie ook het projectdocument `claude/slang_onthoofding.md`.

- **Wanneer**: elke kill met slag 2 van de stokken (`atkStok === 'slag2'`, de zijwaartse hook) op een zand-, zwarte, knock-
  of fosforslang, altijd (Tom 04-12: een kill met slag 2 is al zeldzaam, dus geen knikkerzak meer; `kopMag`). Niet in het
  Duel, wel in Co-op, Survival en The Clay City (tot 04-12 stond het in alles met `pvp` uit, en zag Tom hem nooit). De stapslag
  (de eerste slag) doodt een slang die opkomt om te bijten al in een klap; Tom koos (27-11) om het toch alleen bij slag 2 te
  houden, want die slaat de kop richting de camera. Slag 2 stapt een eind door, dus een slang net buiten het bereik van de
  stapslag is de kans.
- **Een plek die beslist** (`kopZet`): wie de kill rekent (single player, of de host in Co-op, ook voor de slag 2 van een gast
  via `mpcInlineDood` en `fosforRaak`) zet op de slang `kop`, `kopVan` (wie sloeg, `mpcWissel.p` bij een gast), `kopGroot`
  (`kopRustig`) en `kopPose`. Die velden gaan in Co-op vanzelf mee in de stand. Het tekenblok van de slangen en van de
  fosforslangen start dan het kopje bij elke speler (`kopStart`, `s._kopGestart`). Wie sloeg ziet de grote versie als het
  rustig was, de rest het kleine kopje met de nekstomp en de spuit, zonder lens. Hitstop en slowmotion alleen zonder
  teamgenoten (`kopTeam`), want die zouden het spel van de anderen storen.
- **De fosforslang**: op het lijf en van steen. Zijn koppen komen uit `tools/slang_kop.py` (mosgroen met
  geelgroene zadels, het oog dof), geladen met zijn groep (`kopBeelden('fosfor')`). Hij ligt in zijn laatste houding, dus
  gat, kop en stomp liggen vanaf zijn oog (`fosforKopie(img, 'ogen')`, `kopOog`, `KOP.fosfor`); het lijk met het gat maakt
  `kopFosforLijk` een keer, en zonder kop blijft hij 1,8 s liggen voor hij vervaagt.
- **De fosforslang van steen** (Tom 04-12, `kopSteen`): een stenen kopje (`enemies/slang_kop/fosfor_steen/`, uit
  `tools/slang_kop.py`: koud grijs met korrel zoals `fosforMaak`, de stomp een ruw breukvlak) vliegt weg, zonder bloed, zonder
  spuit en zonder lens (door de camera alleen een schok). Het lijf brokkelt van de nek naar de staart weg in
  `KOP.fosfor.brokkel.stappen` rafelige happen over `duur` seconden, met brokjes waar het afbreekt (`kopFosforBrokkel`).
- **Rustig of druk** (`kopRustig`): rustig is geen levende vijand binnen `KOP.rust` (600) wereld-px op Amirs niveau
  (`KOP.laag`), geen Nyundo, en geen gif, bout of dolk in de lucht (`venom`, `krbPijlen`, `banDolken`).
  - Rustig, de grote versie: hitstop 0,09 s en de wereld 0,6 s op 0,35 met een korte ramp terug (`kopTraagNu`, in `loop`
    naast `dubbelTraagNu`). De kop vliegt op echte tijd (`kopStap`), in schermcoordinaten zoals `TON.lens` (plek in het
    beeldvlak plus diepte d, op het scherm 1/d groter), getekend na `tonLensTeken`. Altijd recht door de camera (`door`: d = 0,02^(u^1,25), zodat er genoeg beelden zijn waarin hij het beeld vult; onscherp; voorbij
    als hij 2,6x de beeldhoogte is). De versie rakelings langs (`langs`) zit alleen nog in de sandbox (Tom: de kop vliegt
    altijd naar de camera). Hij stopt nooit op de lens (Tom). Door de camera: een rode flits van 0,06 s en spatten op de
    lens (`lensSpatMaak`/`lensSpatTeken` met `KOP.lens`) die in 0,6 s weg zijn, een schok en het bloedgeluid.
  - Druk, de kleine versie (`klein`): hitstop 0,06 s en 0,3 s traag, de kop in de wereldlaag (`kopWereldTeken`, voor de
    slangen): een boog van 0,7 s een stukje naar de camera (1,3x groter, landt `KOP.klein.voor` Amir voor de grondlijn),
    een keer stuiteren en liggen tot het lijk vervaagt.
- **Geluid** (`KOP.geluid`, `kopLaadGeluid`, lui in `kopReset` als het level slangen kan hebben): bij de klap de bats
  (`sounds/houtraak.mp3`, bij de kleine zachter), bij de grote de zoef `sounds/kop_zoef.mp3` (ElevenLabs, "Airy rushing
  whoosh of an object tumbling through the air toward the listener..."); is die er niet, dan de oude ruis (`kopZoef`).
- **De kop**: vier aanzichten (zij, schuin, voor met open bek, rug), `enemies/slang_kop/<groen|zwart|knock>/kop_*.png`,
  geladen met de slang (`slangLaad`, `snk[k].kop`). Bron: een Grok-blad (post 422e6582-...), gekeyd naar
  `enemies/slang_kop/bron/`, met een fel groene nekstomp (om de moderatie); `tools/slang_kop.py` maakt de stomp vlees en
  kleurt de zwarte en knockslang om. De koppen kijken naar rechts: vliegt hij naar rechts weg, dan gespiegeld.
- **Het lijk**: de gewone doodsanimatie (`SLANG_DOOD.soort.kop`) met een gat om de kop (`destination-out` in het werkdoek,
  `KOP.gat` om `SLANG_DOOD.kop[f]`, de kop per doodframe), een nekstomp en de donkere spuit (`bloedSpuitCache.donker`) van
  het lijf af (`kopStompTeken`). Het gat is in de engine, er is geen eigen Grok-lijf zonder kop (nog te doen als het moet).
- **Test 98: Snake heads** (`STOK_LEVELS`, `slangKop: 1`: elke kill met slag 2, de rust beslist de versie). Sandbox, bij de
  stokken: **Snake head** (1 op 6, altijd, door de camera, langs, klein; `kopSb`, `KOP_SB`). Proefrit:
  `node tools/slang_kop_test.js [map]` (met `CHROME=/pad/naar/chrome` als Playwright geen eigen browser heeft).
- Nog niet: Co-op (de gast ziet het niet), en de lessen voor de grok-skill staan in het projectdocument.
