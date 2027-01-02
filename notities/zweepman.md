# De zweepman

`ZWM`, `ZWM_TOUW`, `makeZweepman`, `updateZweepman`, `hitZweepman`, `zwmTeken`, `zwmTouwStap`, `zwmRaakt`. Een testvijand
(regel 12: een gewone vijand, geen baas): een pezige, kale bandiet die laag en loerend op Amir af sluipt en een lage
zweepslag uitdeelt, laag of hoog. Alleen in de sandbox (rij **Zweepman**, met **AI uit** en **Slag: wissel/laag/hoog**)
en in Test 58.

## Het gevecht

- **Rust en sluipen**: in zijn wacht wiegt hij (`idle`, 8 fps); ziet hij je (`zichtWaak`, zoals de schildman), dan sluipt
  hij op je af (`loop`, `ZWM.loopFps`, `ZWM.loopV` wereld-px/s, net als de andere vijanden en dus los van de schermhoogte;
  eerst was het 4,5 idle-pixels per frame, 42 px/s op een laptop en 23 op een telefoon). Binnen `ZWM.houd` blijft hij staan. Keien en
  ravijnen houden hem tegen (`knockBlocked`, regel 7); hij vault niet.
- **Twee slagen** (`ZWM_SLAG`, per slag de set, de terugweg, de frametijden, de knal en de boog van de punt); hij kiest
  willekeurig (`ZWM.hoogKans`), of vast met `s.slagVast` (de sandboxknop **Slag**). De tell zegt welke: **laag** = zijn
  borst naar je toe en grijnzen, **hoog** = hij komt omhoog met zijn rug naar je toe en de zweep boven zijn hoofd.
- **De hoge slag** (`hoog`, terugweg `hoogterug`): de zweep slaat over zijn hoofd naar hoofdhoogte; alleen het stuk hoger dan
  `hoogMin` raakt (gebukt is Amir zo'n 237 idle-pixels hoog), dus bukken of kruipen gaat eronderdoor. De punt trekt harder
  (`wExp`, `kracht`), zodat de zweep op hoogte blijft in plaats van door te zakken.
- **De lage slag** (`slag`, op ms per frame): binnen `ZWM.aanval` (en verder dan `ZWM.min`) en op hetzelfde
  niveau (`kooiZelfdeHoogte`). Hij begint bij `tellVan` (de eerste frames van de clip zijn lang grijnzen). De tell: hij
  draait zijn borst naar je toe en grijnst; tot `pantserVan` onderbreekt een treffer de slag, daarna zet hij door. Vanaf
  `slagVan` is de zweep een touw in code; op `knal` knalt hij (een flitsje, een ruisknal in Web Audio
  `zwmKnalGeluid`, een kleine schok). De zweep raakt van `gevaarVan` tot `ZWM.gevaarNa` s na de knal, en alleen het
  stuk dat lager is dan `laagH` boven de grond (`zwmRaakt`, elk touwpunt tegen Amirs vak): springen helpt, bukken niet.
- **Het herstel** (`herstel`, `ZWM.herstel` s): de spreidstand met zijn rug naar je toe, de zweep gestrekt op de grond. Dit is
  het raam om te straffen. Daarna de terugweg (`terug`, `ZWM.terugFps`, tot `terugTot`) en `ZWM.cool` rust.
- **Geraakt**: drie treffers (`ZWM.hp`, met de health-balk), een witte flits, een korte hitstop en een terugstoot. Dood: een
  witte flits en wegvagen (`ZWM.vervaag`), `banSterf` en `vijandDood`. Een flinch is er nog niet.
- **De sterfval zonder fasen** (`zwmArmDood`, Co-op en elk level zonder `fasen`): de dodelijke treffer slaat zijn arm eraf
  (een flits, de kreet `armeraf`, het bloedgeluid, de set `armeraf`) en meteen daarna valt hij met de val van fase 2 (de set
  `dood`, zie "De dood in fase 2"), zonder te bevriezen, onder zijn doodskreet. Hij telt al bij de treffer als dood
  (`vijandDood`). In `zwmDoodStap` is dat `s.dood.arm`. Een sluipaanval of een tik van het gif geeft nog de witte flits en
  het wegvagen. De twee sets (`ZWM_DOOD_SETS`) laadt `zwmLaad` altijd mee, zodat ook een gast in Co-op ze heeft.

## Het ritme

Afgesteld op ongeveer 1 s van het begin van de slag tot de knal en zo'n 3,4 s van slag tot slag (eerst 1,3 s en 4,8 s):

- **Laag**: tell 0,42 s, opzwaai 0,29 s, slag 0,25 s (`dur` in `ZWM_SLAG.laag`); **hoog**: 0,46, 0,36 en 0,21 s.
- Daarna `ZWM.herstel` 0,5 s, de terugweg op `ZWM.terugFps` 18 (laag 1,2 s, hoog 0,9 s) en `ZWM.cool` 0,6 s rust.
- Alle tijden lopen op `gameTempo` (het tempo uit de instellingen), net als bij de andere vijanden.

## Laag en hoog zien

Beide slagen begonnen met dezelfde boog over zijn hoofd: de lage viel van boven op Amir, en de hoge zakte precies op de
knal al naar de grond (de `liggen`-kracht begint op de knal). Nu:

- **Laag**: de boog loopt via omlaag (`boogVan` 40, `boog` -125) en trekt hard naar de grond (`kracht` 3,5, `wExp` 0,8): de
  zweep veegt over de grond en komt nooit boven zijn hand. Een zandspoor achter de punt (alleen onder `ZWM_FX.laagOnder`),
  stofwolkjes waar het touw snel over de grond gaat, en op de knal een plof stof.
- **Hoog**: `strak` in `ZWM_SLAG.hoog`: vanaf `van` frames voor de knal tot `na` s erna trekt de punt veel harder
  (`kracht` 7, `wExp` 0,6, `boog` 105) en blijft `prog` onder 1, dus geen `liggen` en geen doorzakken: de zweep staat
  gestrekt op hoofdhoogte zolang hij kan raken.
- **De gloed** (`ZWM_FX.gloed*`, in `zwmTouwTeken`): warm licht onder het touw (`lighter`), feller waar het snel gaat, zodat
  je de zweep ook tegen een drukke achtergrond ziet.
- **De knal**: een lichtflits op de punt (een radiaal verloop) met `vonken` korte vonken in de slagrichting (`s.knalRicht`,
  vastgezet op de knal). Eerst was het een ster met acht stralen plus een ring, en dat leek op een wieltje.
- **De waarschuwing** (`zwmWijsTeken`, `ZWM_FX.wijs*`): tijdens de tell gloeit de plek waar hij gaat slaan, achter hem
  getekend, zacht pulserend. Laag een warme koepel van licht op de grond, hoog een lichte band op hoofdhoogte. Hij komt op
  van `tellVan` tot `slagVan` en dooft in `wijsNa` s na de knal.
- De knal is `sounds/zweepslag.mp3` (een echte zweepklap, de stilte ervoor eraf), zachter op afstand (`takelPan`).

Het spoor en het stof lopen op speltijd (`zwmSpoorStap` in de update, `zwmFxAchter` bij het tekenen).

## Testopties (pauze, Settings, Designer, Enemies, Whip man)

`ZWM_TEST`, bewaard in `localStorage` onder `amir.zweep`; de knop staat er alleen in een level of sandbox met een
zweepman (`zwmTestKnopToon`).

- **Rode laag** (`zwmRoodTeken`): een brede rode band achter de hele zweep, fel rood waar hij op dat moment kan raken
  (`zwmGevaar` en `zwmRaaktHoogte`, dezelfde regels als `zwmRaakt`), en een rode stippellijn op de raakhoogte (`laagH` of
  `hoogMin`).
- **Tempo tijdens de slag** (5 tot 100%): de hele wereld vertraagt zolang een zweepman slaat of in zijn herstel ligt
  (`zwmTraagNu`, na `gameTempo` in de lus).
- **Slag**: wissel, laag of hoog (gaat boven `ZWM.hoogKans`; de sandboxknop `slagVast` gaat er weer boven).
- **Gloed op de zweep** en **Waarschuwing vooraf**: aan of uit (`ZWM_TEST.gloed`, `ZWM_TEST.wijs`, standaard aan), om te
  vergelijken.

## Bloed en kreten als je hem raakt (oud en nieuw)

`ZWM_BLOED`, `zwmBloedRaak`, `zwmDruppelStap`, `zwmDruppelTeken`, `zwmSneeLaag`, `zwmKreet`. Een rake treffer (niet als je speer
afketst) geeft een snee uit het bloedsysteem (`design/bloed/snedes`, via `bloedSneeLaad`), geknipt op zijn lijf met
`source-atop`; treffer 1 op zijn voorste bovenarm, treffer 2 (zonder fasen) over zijn borst. Een spat uit de wond naar Amir toe
(`spat`, `spatV`), daarna druppelt de wond `drup` s na, en de vlekken blijven `lig` s op het zand. De snee staat op een vaste
plek t.o.v. zijn anker, dus in een sterk gedraaide pose schuift hij wat over zijn lijf (net als bij de bandiet).

Met fasen gaat de armsnee mee met de arm (`s.armSnedes`, getekend in `zwmArmTeken`). De stomp druppelt in dezelfde lijst
(`s.druppels`). In fase 2 geeft een treffer in het uitrusten ook een spat.

De kreten (`zwmKreet` gaat voor, zonder kans of rust, en zet daarna `ZWM_STEM.rust`):
- `sounds/zweepgeraakt.mp3`: bij elke rake treffer. De eerste van de twee kreten uit de opname (0,07 tot 0,93 s, korte fade).
- `sounds/zweeparmeraf.mp3`: als zijn arm eraf gaat (`zwmArmEraf`), de kreet tot 2 s met een zachte uitloop. Na de armeraf
  lacht hij meteen (`zwmKreet('lach')`).
  Onder de kreet speelt ook het bloedgeluid van de executie (`bloedSpeel`, `sounds/bloedspuit.mp3`).
- `sounds/zweepsterf.mp3`: zijn doodskreet bij de laatste treffer, in fase 1 en onder de val van fase 2 (`zwmDoodStap`), in plaats van
  de kreet `geraakt` en de doodskreet van de bandiet.
  Begint in fase 2 de val, dan spuit er een klein beetje bloed uit de stomp (`zwmDoodSpuit`, `ZWM_BLOED.doodSpuit`), met
  het bloedgeluid (`bloedSpeel`) over de doodskreet heen.

## Zijn stem

`ZWM_STEM`, `zwmZeg`, `zwmStem` (lui gemaakt in `zwmLaad`, weg in `laadVrij`). Drie geluiden in `sounds/`:

- `zweeplach.mp3`: als hij in beeld komt (`s.geroepen`), en na een treffer op Amir soms (`raakLach`).
- `zweepcomehereboy.mp3`: als hij je achterna gaat sluipen en je verder dan `komVer` keer zijn aanvalsafstand staat (`komKans`).
- `zweepfeelmyhurt.mp3`: als zijn zweep je raakt (`raakVoel`), en soms al bij het begin van de slag (`tellVoel`).

Na elke zin zwijgen alle zweepmannen samen `ZWM_STEM.rust` s. "Come here boy" en "feel my hurt" zijn geknipt uit
een opname met beide zinnen (tot 1,46 s en vanaf 1,84 s, met een korte fade), zodat ze los te spelen zijn.

## Het touw

`ZWM_TOUW` (de instellingen uit de proefpagina): een ketting van 30 punten (verlet, 240 stapjes per seconde) in de eigen
ruimte van de zweepman (idle-pixels, anker (0,0) op de grond, naar links kijkend). De wortel is het eind van het handvat in
zijn vuist (`zwmWortel`): de hand komt per frame uit de json (`hand`, vuist en richting) en wordt tussen twee frames
ingeschoven (`zwmHand`). In de slag trekt de punt een boog (`boog` graden, `kracht`) naar laag voor hem; na de knal hangt hij
uit de hand en ligt hij gestrekt (`liggen`). In de laatste frames zit zijn hand achter zijn dij (`achter` in de json): dan
tekent het touw achter het lijf. Getekend als vloeiende, taps toelopende lijn met zwarte rand en een gevlochten streep.

## De kleuren

Hij loopt in het bandietpalet: een marineblauw vest, een kaki-olijf broek, een rode sjerp en een zwarte baard (zoals de
schildbandiet en de kruisboogbandiet). De aangeleverde lagen (blauw vest, teal broek, oranje sjerp, rode baard) staan in
`enemies/zweepman/bron/lagen/`; `tools/zweepman_kleur.py` kleurt ze om naar `lagen/` (hertint: de lijnen blijven). De
opgerolde zweep (`*_z.png`) en de losse arm (`f2_arm.png`, alleen huid) gaan er niet doorheen. De sjerp herkent het script
aan oranje vlakken die tegen de broek liggen; de oorring, een opgeheven vuist en de groene zweem op het hoofd in een paar
fase-2-frames (al in de bron, van het wegkeyen van de groene zweep) blijven zoals ze zijn. Een nieuwe export zet je gewoon in
`lagen/` en dan draai je het script, daarna `gen-klein.py` en `gen-offline-manifest.py`.

## De lagen

`enemies/zweepman/zweepman.json` en `lagen/`: per beweging (`idle`, `loop`, `slag`, `terug`) per frame `lijf` en `zweep`,
elk `{src, dx, dy, w, h}` t.o.v. het anker (midden tussen de voeten) en de grondlijn, in idle-pixels (de gehurkte figuur is
`ZWM.fig` = 313 hoog; getekend op `ZWM.hShare` van Amirs hoogte, `zwmScale`). `zweep` is Grok's opgerolde zweep als losse
laag in leerkleur (rust, lopen, tell, terugweg); in de slag en het herstel tekent het touw. Alle lagen kijken naar links.
Lui geladen (`zwmLaad`, `zwmLaadLevel` in `laadLevel`, vrijgegeven in `laadVrij`, `warmBouw`). Een kleine set via
`gen-klein.py` (`enemies/zweepman/lagen`, drempel 60, `KLEIN_FAM`). Ongeveer 173 MB uitgepakt op de grote set, een kwart
daarvan op de kleine.

Gemaakt uit Grok-clips (idle, sluipen, de lage slag en de terugweg), gekeyd en opgeschoond in de chat; de werkwijze staat in
het project (`claude/zweepman_overdracht.md`). De zweep is fel groen gegenereerd en overal weggekeyd.

## Fase 2: de arm eraf (`fasen: true`, Test 59)

Alleen met `fasen: true` in de spawn (Test 59), of in de sandbox met **Fasen aan** (nieuwe zweepmannen) en **Arm eraf**
(de zweepmannen die er staan gaan meteen door). Alles staat in `ZWM2` en de sectie "de zweepman, fase 2".

- **Fase 1** duurt `ZWM2.hp1` (2) treffers. De laatste start `zwmArmEraf`: witte flits, hitstop en de set `armeraf`.
  Een sluipaanval of een tik van het gif (`gifTikNu`) slaat dat over: dan is hij gewoon dood.
- **De arm** (`s.arm`, `zwmArmStap`, `zwmArmTeken`): vanaf frame `los` van `armeraf` hangt de losse arm
  (`lagen/f2_arm.png`, met draaipunt `px, py`, hoek `th0` en lengte `L`) aan de stomp en slingert hij achter het lijf.
  Na `ZWM2.armHang` s scheurt hij los, valt hij, kiept hij plat (0 of 180 graden) en blijft hij `armLig` s op de wereld
  liggen. Daarna vervaagt hij. Uit de stomp druppelt bloed op de grond.
- **De wond** (`zwmWondTeken`): een rode ellips met een bot, op `fr.stomp` van elk frame. In `mep`, `sprong`, `sprongterug`,
  `rustin` en `rust` komt die stomp uit de gele zone van de clip. In `armeraf` en `lach` rekent `postfix_f2.py` hem uit vanaf het
  vest (de baardregel pakte soms zijn kin).
- **De cyclus** (`ZWM2.cyclus`): `lach` (een keer), dan steeds `mep` (een gewone slag plus een backhand, de zweep is het touw,
  het raakt op elke hoogte en slaat Amir `mepDuw` weg), twee keer `sprong` plus `sprongterug`, en dan `rustin`, `rust`
  (`rustDuur` s in een lus) en `rustuit` (`rustin` achteruit). Bij `mep`, `sprong` en `rustin` draait hij naar Amir.
- **De sprong** heeft zijn verplaatsing in de frames zelf: het lijf schiet zo'n 340 idle-px vooruit en komt dan terug, netto
  `verschuif` (-72) na `sprongterug`. Staat Amir verder dan `sprongBereik`, dan schuift hij in de sprong nog tot `sprongExtra`
  extra op. Het touw begint pas bij index 27 (daarvoor ligt de rol over zijn achterbeen en zit hij als leer in het plaatje).
  Het gevaar geldt van het begin van het touw tot `gevaarNa` s na de knal (`sprongGevaar`), want bij de knal is hij al
  doorgedraaid.
- **Kwetsbaar** (`zwmF2Kwetsbaar`): alleen in `rustin`, `rust`, `rustuit` en de eindpose van de sprong. Daarbuiten ketst je speer
  af (de houtklap, een korte flits). `ZWM2.hp2` (2) treffers en hij is dood (zie De dood).
- **Raakvak in het uithijgen** (`zwmF2RustVak`): in `rustin`, `rust` en `rustuit` ligt `cx` ver voor zijn lijf uit (bij de zweep
  op de grond), dus het vak rond `cx` miste zijn lichaam en een steek van dichtbij ging door de lucht; alleen de lage zwaai
  raakte. Daar loopt het vak nu over het hele getekende lijf, en telt ook de schacht van de speer (`nbox.schacht`), zodat
  een steek raakt als Amir er vlak op staat.
- **Het touw per segment**: `set.touw` is een lijst `{van, knal, tot, boogVan, boog, kracht, hang, blijf}`. In een segment volgt
  het touw de hand (`fr.hand`), met de boog uit dat segment (`s.f2C` in `zwmTouwStap`). Aan het eind vervaagt het, behalve met
  `blijf`. Daarbuiten zit de zweep als leer in het plaatje.
- **Het raakvak** volgt zijn voeten (`zwmLijfDX`, uit `fr.cx`), want in de sprong staat hij ver van zijn ankerpunt.
- **Laden**: de f2-plaatjes (zo'n 114 MB groot) laden pas als er een zweepman met fasen is (`zwmLaadF2`, `zwmF2Wil`).

De frames komen uit `export_f2.py` en `postfix_f2.py` in de chat (de Grok-clips 1armhit, 1armlaugh, manischslag, draaislag,
de sprong, de terugweg en uitrusten2), op dezelfde schaal en hetzelfde anker als fase 1.

## Oud, nieuw, nieuwer of nieuwer schreeuw (`zweepKeuze`, Test 58 en 59)

`zwmVersie`, `ZWM_NIEUW`, `zwmNieuw`, `ZWM_NIEUWER`, `zwmNieuwer`, `zwmSchreeuw`, `zwmF2Ms`. In een level met `zweepKeuze: true` vraagt het
instellingenscherm van de duo-arena (`duoKeuze`, alleen de rij Zweepman) voor het begin de oude, de nieuwe of de nieuwere
zweepman, of nieuwer schreeuw; de keuze blijft staan (`amir.duoKeuze`) en in de pauze kies je opnieuw (**Zweepman: welke versie**). In de sandbox
de knop **Versie** in de rij Zweepman (oud, nieuw, nieuwer, nieuwer schreeuw; standaard nieuwer schreeuw, geldt meteen voor alle zweepmannen).
Nieuwer schreeuw is de standaard van het spel (`ZWM_STANDAARD`): een level zonder het veld (de stad, Oaktown, De Belegerde Stad) krijgt
die versie, en het is ook de beginkeuze in Test 58 en 59 als er nog niets bewaard is. Tot november 2026 hielden die levels de oude. Nieuwer is nieuw plus wat onder "De nieuwere versie" staat: `zwmNieuw()` is ook
waar voor nieuwer.

De nieuwere versie (`ZWM_NIEUWER`, alleen fase 2): in nieuw was hij het grootste deel van zijn cyclus onaantastbaar (van de
mep tot het eind van de eerste uithaal zo'n 4,6 s, en in een cyclus van 14 s maar 5 s te raken), en sloeg elke treffer je weg.

- **Alleen in de slag onaantastbaar** (`onaantastbaar`, per set de frames, in `zwmF2Kwetsbaar`): de mep van de inzet tot
  net na de knal (6 tot 20 en 51 tot 60, zo'n 0,35 s per slag), de uithaal van het begin van de slag tot net na de knal
  (28 tot 52, zo'n 0,7 s). Daarbuiten is hij te raken: in de opzwaai, tussen de twee mep-slagen, op de terugweg en in het
  uitrusten. De arm eraf en de lach blijven zoals ze waren.
- **Doorslaan kost een leven**: een treffer onderbreekt hem niet. Raak je hem vlak voor zijn slag, dan zet hij door en
  raakt zijn zweep jou ook.
- **Minder ver weg, wel verdoofd**: zijn treffer duwt `duw` (0,4) keer zo ver als `mepDuw` en `sprongDuw`, en zet `hurt`
  op minstens `stun` (0,5 s, de gewone treffer is 0,38 s): even geen besturing.
- **Een treffer meer**: `hp2` 3 in plaats van `ZWM2.hp2` (2).

De vierde versie, **nieuwer schreeuw** (`zwmSchreeuw`, de sleutel `schreeuw`): nieuwer, en daarbovenop (ook in `ZWM_NIEUWER`)
wat er na het spelen van nieuwer nog stoorde: na de arm eraf kon je nog een paar keer in de lucht slaan voor hij aanviel, en
in fase 1 was hij alleen in zijn herstel te raken. `zwmNieuwer()` is ook waar voor deze versie.

- **De schreeuw duwt je weg**: als zijn arm eraf gaat (`zwmArmEraf`) is hij onaantastbaar, dus duwt de schreeuw Amir zonder
  schade weg tot `schreeuw.afstand` (620 idle-px) van hem, met een stofwolkje. Daarvoor kon je 1,9 s in de lucht slaan.
- **De lach is te raken** (1,5 s): hij staat je uit te lachen, dus daar mag je hem voor straffen.
- **Fase 1 net zo** (`zwmF1Kwetsbaar`, `zwmDur`, `hitZweepman`): hij slaat sneller (`slagTempo` 1,5, nieuw 1,25), is te raken
  behalve in zijn slag zelf (van `slagVan` tot `slagNa` frames na de knal, en in de inzet), en een treffer onderbreekt zijn
  slag niet meer (geen `pantserVan`). Wie blijft staan en blijft slaan, moet zijn slag dus ontwijken: laag springen, hoog
  bukken. Daarom ook `hp1` 3 in plaats van `ZWM2.hp1` (2).

De nieuwe versie (de tweede opzet: dezelfde vaste cyclus als oud, maar zonder veilige plek):

- **Een langere zweep**: `ZWM_NIEUW.lengte` 520 idle-px (oud `ZWM_TOUW.lengte` 380), via `zwmLengte()` in het touw. De
  waarschuwingsgloed loopt mee en begint vlak bij hem.
- **Fase 1, afstand houden**: hij slaat binnen `aanval` (600, oud 440) en sluipt achteruit (de loopclip achterstevoren,
  `terugV`) als Amir dichterbij komt dan `houd` (360, oud 260). Staat hij klem, dan slaat hij meteen. Op je af loopt hij
  `loopV` 150 (oud 100). Tussen `houd` en `houd` plus `houdBand` (60) staat hij stil: zonder die band wisselden terugwijken en
  naderen elk beeld af als hij Amir niet kon slaan (Amir op een kraamdak onder zijn galerij), en bibberde hij op de grens.
- **Fase 1, geen gat dichtbij**: oud sloeg hij niet binnen `ZWM.min` en raakte het touw pas vanaf zo'n 160 (laag) en 350
  (hoog) idle-px; tegen hem aan was je veilig. Nieuw slaat hij ook dan, en binnen `dichtbij` (340) raakt de slag zonder
  touw (in `zwmRaakt`), met dezelfde regel: laag springen, hoog bukken.
- **Fase 2, sneller**: de mep en de sprong 1,3 keer (`tempo`), de lach en de terugweg 1,2 keer, en het stuk zonder zweep
  in de mep (`mepGat`) nog eens drie keer sneller. Uitrusten blijft even lang. De cyclus is de vaste `ZWM2.cyclus`,
  maar met de uithaal in plaats van de sprong (`zwmCyclus`).
- **Fase 2, de uithaal in plaats van de sprong** (`ZWM_NIEUW.uithaal`, de beweging `uithaal` in `zweepman.json`, gemaakt
  met `tools/zweep_uithaal.py`): in de sprong knalde de zweep op het moment dat zijn arm naar achteren zwiepte, dus achter
  hem, en kwam hij maar een stukje voor hem uit. De uithaal speelt dezelfde frames in een andere volgorde: gebukt met de
  rol (sprong 0 tot 9), de opzwaai (20 tot 36: de lus over zijn hoofd naar achteren, de arm achter hem), even stil, dan de
  slag (35 terug tot 17: over zijn hoofd naar voren en een diepe uitval met de arm gestrekt naar Amir, daar knalt hij) en
  terug naar de eindhouding (18 tot 44), waarna `sprongterug` aansluit. Vanaf de opzwaai staat het lijf 196 idle-px naar
  achteren geschoven, zodat zijn voeten bij de overgang van 9 naar 20 blijven staan; aan het eind schuift `verschuif` zijn
  anker evenveel op (in `zwmF2Volgende`, nu voor elke set met `verschuif`). Van `schuifVan` tot `schuifTot` schuift hij naar
  Amir toe tot die `doel` idle-px voor zijn anker staat (hoogstens `voor`/`terug` per frame), en daarbij kijkt het spel naar
  waar zijn lijf in de uitval staat, zodat een kei of ravijn hem ook dan tegenhoudt. Het touw: `hang` in de opzwaai, de
  slag-boog (`ZWM_NIEUW.uithaal.boog`) van de uitval tot net na de knal, en `hang` op de terugweg; in frames 20 tot 26 zit
  de zweep in de tekening. In 17, 18 en 19 is de rol uit de tekening gepoetst (`lagen/f2_uit_*.png`, `POETS` in het script)
  en staat de hand er gemeten bij (`HAND`). Te raken (`kwetsbaarVan`) vanaf frame 30 van de terugweg. De oude versie houdt de
  sprong.
- **Fase 1, de inzet: de lus achter hem langs** (`ZWM_NIEUW.inzet`, `zwmInzet`, `s.inzetP`, `s.inzetGevaar`): oud kon je door
  hem heen lopen en achter hem veilig staan. Nieuw blijft hij op het eerste slagframe (`slagVan`, arm omhoog en naar achteren)
  `duur` s staan, en trekt de punt eerst naar achteren (`s.inzetC`, de boog uit `inzet`): laag schuin naar de grond achter hem,
  hoog achter hem langs op hoofdhoogte. Daarna loopt de slag gewoon naar voren. Vanaf `gevaar` van de inzet raakt het touw
  achter hem (laag tot `raakH` 140 boven de grond, de lus hangt daar op kniehoogte; hoog boven `hoogMin`), en vlak achter hem
  (binnen `dichtbij`) zijn arm, met dezelfde hoogteregel. Gemeten: achter hem raak tot 450 idle-px, gebukt onder de hoge veilig.
  De waarschuwingsgloed loopt tot `inzet.achter` achter hem door.
- **Fase 1, speren neerslaan** (`zwmMepSpeerKan`, `zwmMepSpeerStart`, `zwmSpeerNeer`): een speer die op hem af vliegt slaat
  hij met een snelle hoge slag (vanaf `slagVan - mepSpeer.voor`) uit de lucht, zodra de knal op tijd komt. De speer valt waar
  de zweep hem raakt, zo'n 100 idle-px voor hem, als losse speer (E). Raakt hij zijn lijf voor de knal, dan slaat hij hem ook
  neer. Alleen een worp van binnen zijn zone (vlakbij) raakt nog. Niet de Pathfinder met Lashproof (`pfZweepVrij`, zie "de
  Pathfinder Spear" in `notities/speer.md`): die slaat hij niet weg. Zo raak je hem alleen in zijn zone, door eerst een slag te
  ontwijken (springen, bukken of je schild, dat de zweep via `hurtPlayer` vangt) en dan in zijn herstel te steken.
- **Fase 1, alleen in zijn herstel te raken** (`zwmF1Kwetsbaar`): buiten zijn herstel en de terugweg ketst je speer af (de
  houtklap), ook de lage zwaai. Oud kon je in zijn tell op hem af lopen en steken: dat onderbrak zijn slag, en zo hield je hem
  vast. Nu moet je eerst zijn slag ontwijken. Zijn slag is ook sneller (`slagTempo` 1,25, via `zwmDur`): laag 0,77 s tot de
  knal (oud 0,96), hoog 0,82 (oud 1,03).
- **Het schild**: Test 58 en 59 hebben `schild: true` (C), zodat blokken een van de manieren is om in zijn zone te komen.
- **Fase 2, de mep naar voren** (`mepBoog`, per segment): de slag veegt laag naar voren, de backhand komt van boven naar
  voren, allebei strak (`strakNa`). Tegen hem aan of achter hem raakt de mep ook (`zwmF2Raakt`): alleen afstand helpt.
  Gemeten: raak van -80 tot 650 idle-px, op 800 niet meer.
- **Fase 2, de sprong slaat naar voren**: oud zwaaide de zweep in de sprong omhoog en naar achteren, over Amir heen (hij
  landde bijna op hem). Nieuw vervangt `sprongBoog` de boog van dat segment (van boven zijn hoofd naar recht voor hem, harder
  trekken), en blijft de punt `strakNa` frames na de knal strak naar voren trekken. Zolang raakt hij ook (`zwmF2Raakt`).
- **Fase 2, de sprong mikt**: in de frames `sprongVan` tot `sprongTot` schuift hij per frame zo dat Amir op `sprongDoel`
  (360 idle-px voor zijn anker: daar reikt de slag op volle snelheid, gemeten 350 à 420) uitkomt, hoogstens `sprongVoor`
  vooruit of `sprongTerug` terug per frame. Oud schoof hij alleen vooruit en sloeg hij soms over Amir heen of ernaast.

Gemeten (Amir stil, afstand in idle-px tot zijn anker, 0 tot 800): oud miste de lage slag op 0 en 80, de hoge op 0 tot 250, en
de sprong op 250, 450 en 650. Nieuw raakt elke slag op elke afstand van 0 tot 800 (de sprong tot zo'n 550, daarbuiten haalt
hij je niet meer in), en de mep raakt nu tot 650 in plaats van 450.

Speren (fase 1, Amir gooit vlak vanaf 300 tot 1600 idle-px): oud raakt de worp hem (of valt hij te kort); nieuw slaat hij
elke worp vanaf 700 neer, op zo'n 100 voor hem; vanaf 300 (al in zijn zone) raakt hij nog.

## De dood in fase 2 (`zwmDoodStap`, `s.dood`)

De dodelijke treffer geeft de doodskreet (`banSterf`) en een hitstop. Hij bevriest `ZWM2.doodVries` s in de houding van dat
moment en valt dan met de Grok-val: de set `dood` (26 frames, uit de clip "dewath2", gemaakt vanaf rustframe 90 en op dezelfde
schaal en plek gezet als de rustset). Een kwartslag naar de camera, de knieen begeven het en hij zakt in elkaar, steeds sneller.
Op frame `land` een schudding en stof, en `pof.voor` frames eerder de plof (`sounds/bavland.mp3`, zacht). Na `doodLig` s liggen
vervaagt hij. Sterft hij niet in de rust (de nieuwere versie is ook in de mep of de uithaal te raken), dan vloeit zijn houding
van dat moment in `doodMix` s over in het eerste frame van de val (`s.dood.van`, in `zwmF2Teken`). Een stijf omkiepen in code
is geprobeerd en afgekeurd.

In de valframes raken alleen de zweep en de uitgestoken hand de grond; zijn romp ligt zo'n 35 bron-px hoger, en op de brug
of een galerij leek hij daardoor boven de planken te zweven. Daarom zakt het lijf tijdens de val geleidelijk `ZWM2.ligZak`
(30) bron-px, van 0 op het eerste frame tot alles op `land` (in `zwmF2Teken`): de romp ligt dan op de vloer en de zweep net
ervoor. De losse arm ligt al op de grondlijn (`zwmArmStap`).

## Nog te doen

- In fase 2 laten de touwframes van de mep en het eind van de sprong nog kleine reepjes broek los waar de zweep over zijn
  benen ging (de bron is daar vlekkerig).
- Berserk: de speer uit de lucht slaan. Fase 3: het been eraf, op zijn knie, de laatste klap of een executie.

- De lage slag begint nog op hoofdhoogte, omdat zijn arm in de Grok-clip over zijn hoofd zwaait; de zweep zelf blijft
  laag. Een clip waarin hij van onderen of opzij uithaalt (de hand onder de heup) maakt het helemaal zuiver.

De vangst (de zweep om je speer, touwtrekken) en een flinch.

## Speerworp raakt (`ZWM_TEST.worp`, standaard aan)

`zwmWorpRaakt`, in `hitZweepman` en `zwmMepSpeerKan`. Een geworpen speer raakt de zweepman in fase 1 altijd, ook buiten
zijn herstel, met het gewone bloed, de snee en de kreet; van dichtbij steken werkt nog steeds alleen in zijn zone. Het
wegslaan uit de lucht (`mepSpeer`) blijft, maar alleen als hij rustig staat of sluipt (niet op de terugweg na een slag) en
Amir in het oog heeft (`!s.zWacht`). Gooi je terwijl hij slaat of uitrust, dan raak je hem.

Waarom: twee zweepmannen tegelijk met tegengestelde slagen (een laag, een hoog) waren alleen met een getimede rol te
ontwijken. Nu bestrijd je ze ook op afstand, maar met drie treffers en twee speren (hand en rug) moet je minstens een keer
je speer bij ze ophalen. Uit te zetten in de pauze onder Zweepman: test (**Spear throw hits**). Fase 2 heeft zijn eigen
regel en is niet veranderd.
