# Levels: velden, toevoegen, de Maker en de sandbox

## Een level lezen of schrijven

Amir loopt naar links, dus alle `x` zijn negatief en lopen op naarmate je verder
komt. Een leveldefinitie is een gewoon object; de Maker nieuwstijl exporteert (Spel-JSON)
precies hetzelfde formaat naar JSON.

De velden met een langere uitleg staan in `notities/velden.md`; hieronder kort.

| veld | wat |
| --- | --- |
| `name` | naam op het kaartje in het menu |
| `lagen` | sleutel uit `SCENES`: welk uitzicht dit level krijgt |
| `muziek` | sleutel uit `MUZIEK`: welk deuntje eronder loopt (`bg` voor het oude thema); zonder dit veld `MUZIEK_BASIS`, Dark Africa, en in een level met `stad` de stadmuziek Market Shadows (`MUZIEK_STAD`, `music/marketshadows.mp3`); `stad` geeft het eerdere Tense Grounding, `stadgeluid` geeft de oude stadgeluiden zonder muziek, `stil` geeft geen muziek (Stad 6) |
| `winter` | `true` zet het hele level in de sneeuw (witte dieren, sneeuwversies van het decor) |
| `sneeuw` | sneeuw op de grond, los van `winter`: `{soort, dek, van, tot}` (zie hieronder) |
| `grondSoort` | stroken grondsoort in de bodem: `[{van, tot, soort}]`, `soort` savanne, rots, straat, plein of regenwoud (die laatste loopt over ruim 500 px in); per strook een andere grondtegel, met een grillige rand die over een halve cel zacht uitloopt in de grond ernaast, ook op een savannelaag, zwever en gangvloer. De Maker schrijft het uit de grondlijn-cellen; geen bestaand level heeft het (zie `notities/grondsoort.md`) |
| `savGrond` | `true`: de kleigrond van de savanne in plaats van `grondrand.png`, ook op terrassen met `grond: true`, zwevers en opstapjes, met de ondervloer en losse dingetjes erin (`SG`, zie "de kleigrond" in `notities/grondsoort.md`); verplicht in elk nieuw savannelevel en testlevel |
| `tint` | `'wit'`: de stad in een andere kleur, een keer omgekleurd bij het laden (huizen, straat, vloer, fontein, verte; niet de luifels, Amir of de vijanden). Alleen Ishmul (zie "de tint van een level" in `notities/stad.md`) |
| `weer` | het weer onderweg: `[{x, soort, sterkte}]`, `soort` uit `WEER.soorten` (`droog`, `regen`, `onweer`, `zandstorm`, `sneeuw`, `sneeuwstorm`, `mist`, `mistdik`); voorbij `x` slaat het om (zie "het weer") |
| `valschade` | `true` laat een diepe val levens kosten (standaard uit): vanaf een Amir diep een leven, vanaf twee Amir twee (`VAL_VRIJ`, `VAL_ZWAAR`, `VAL_MAX`), en vanaf zes Amir diep is hij dodelijk (`VAL_DOOD`, `fallDeath` in `valLand`), ongeacht je levens. `levelcheck.py` (regel `vallen`) meldt een val van zes Amir of dieper als FOUT |
| `rugMax` | reserve-speren op de rug: 1 in de hand plus zoveel op de rug (0 tot 5; zonder dit veld 1, `RUG_STANDAARD`, overal behalve een level met `geenSpeer`; `rugMax: 0` zet hem uit) (zie `notities/velden.md`) |
| `brekerKeuze` | `true`: op het keuzescherm (en na R) met of zonder schildbreker: de Shield Piercer, of de stokken als schildbreker. Zonder dit veld is de schildbreker er altijd: de Shield Piercer of de Gold King sticks (`brekerNu`). Met dit veld en zonder schildbreker breekt niets de kooi als hij gedekt is; met telt elke stok (Test 109, notities/kooiman-bang.md) |
| `geestspeer` | `true`: je speer is de elite speer Golden Opportunity (GS, Test 114), met rechtsonder het paneel Spear: tune |
| `ringen` | de ringen die Amir in dit level draagt, hooguit twee; nu alleen `['raaf']` bij de vuurspuwer (`ROSA`, Mwenge 14, zie `notities/ring-of-ravens.md`) |
| `equip` | wat je op het draagscherm bij de start al hebt (het scherm zelf is er overal): `{ tas: 4, wards: [...], trinkets: ['grisgris'], spul: { bones: 1 }, kalebas: 1 }` (Test 121, `notities/equip-slots.md`) |
| `ringAan` | ringen uit `RING.soort` die je bij de start om hebt en in de tas af kunt doen, zoals `['ijzer']` (Test 120, `notities/levens-tienden.md`) |
| `tienden` | `true`: een leven leest als 10 health, met een getal naast de hartjes (`TIEN`, Test 120) |
| `wachtTune` | `true`: rechtsonder het paneel Guard: tune met de schuiven van de vechtende stadswacht (WV, Test 113) |
| `carTune` | `true`: rechtsonder het paneel Caracal: tune met de schuiven van de caracal (Stad 25). De spawn `k: 'caracal'` kent `aan: 'paal'` of `'wacht'`, zie `notities/caracal.md` |
| `tickets` | het aanvalsticket: `true` aan, `false` uit, of een object met eigen getallen (`voor`, `achter`, `afstand`, `pauze`, `wacht`, ...); zonder veld `TICKET.standaard` (nu uit). Met `ticketKeuze: true` kies je het aan het begin en na R (alleen Test 96, zie `notities/ticket.md`) |
| `zicht` | `true`: een vijand merkt Amir pas op als hij hem echt kan zien. Voor hem een halve cirkel met een zichtlijn die grond en rots tegenhouden, achter hem de oude afstand maar alleen op zijn eigen niveau, en na 3 s zonder zicht vergeet hij je. Zonder veld de oude manier (alle bestaande levels); een nieuw level krijgt `zicht: true`, een spawn met `zicht: false` houdt toch de oude manier (zie `notities/zicht.md`) |
| `sneak` | `true` (naast `zicht`): de sluipaanval. Een mens-vijand (bandiet, schildbandiet, kooiman, kruisboogbandiet, zweepman) hoort je achter zijn rug in plaats van je te zien (kruipen en stilstaan stil, lopen tot net buiten steekafstand, sprinten van ver, een worp, treffer, klap of neerkomende speer geeft een puls), krijgt argwaan als je vlak achter hem staat en kijkt dan om, en een treffer van achteren op wie je niet opmerkte is in een klap dood (bij de schildbandiet langs het schild). Spawnvlaggen `rug`, `draai`, `pat`. Een nieuw level krijgt `sneak: true`; alleen Test 61 heeft het (zie `notities/sneak.md`) |
| `hpBalk` | `true` of een lijst soorten: 3 levens met een health-balkje boven het hoofd, ook voor Amir; de schildbandiet krijgt een schildbalk erboven. Zonder veld uit, een nieuw level krijgt `hpBalk: true` (zie `notities/velden.md`) |
| `slangEenKlap` | `true`: elke slang (zand, zwart, knock en fosfor) is in een klap dood, ook met `hpBalk` aan. Een nieuw level krijgt `slangEenKlap: true`; Oaktown (makkelijk) heeft het (`SLANG_EEN_KLAP`, in `hpBalkAan`) |
| `hyOmkeer` | `true`: een hyena rent na zijn uitval niet het level uit maar draait om voor de rand van het beeld (`HY_OMKEER`, sinds 31-12-2026: hij blijft in beeld) en komt opnieuw dreigen, of eerder als hij ergens tegenaan loopt; met het zicht wacht een hyena die je kwijt is aan de rand van het beeld. De norm: een nieuw level krijgt `hyOmkeer: true`, Co-op, Co-op solo, de Maker en de sandbox (knop **Draaien om** onder Vijanden) hebben het. De bestaande episodes niet: daar rennen ze nog weg (`hyOmkeerAan`, `hyBuitenRand`) |
| `golf` | `true` of `{ruw}`: de golvende rand. De kruin van de grond, een rotsterras, het dak en de vloer van een gang en het zwarte terrein krijgen een golvende omtrek met textuur, druipstenen, keien en hangblokken (zie `notities/golf.md`); `ruw` schaalt de golven, 1 is de maat uit `GOLF`. Zonder veld uit; alleen Test 49 heeft het |
| `piercer` | vanaf deze x is een van je speren een Shield Piercer (`spAantal`); voor een testlevel (Test 119) |
| `deal` | de straat van Jasusi (`DEAL`, `notities/spion.md`): `les` is de index van de ton die je leert slopen, `stop` de x waar je tot de kaart niet voorbij kunt. Burgers (`vermom`) blijven hier doorlopen als je dichtbij komt. Test 118 en straat 7 van The Back Streets |
| `dakRand` | `true`: het dak van een huis houdt als vloer 0,12 Amir binnen de muur op, zodat Amir niet half naast het huis in de lucht staat (achter de kartels zie je geen dak); een trapbalkon loopt evenver de muur in. Aan in Co-op, City Survival, de Co-op episodes en de Maker; een nieuw level krijgt `dakRand: true` (zie "Achter de kartels" in `notities/stad.md`) |
| `hoogUitzicht` | `true`: gestapelde dikke grondlagen zien er op hoogte hetzelfde uit als de basis (zie `notities/velden.md`) |
| `camKlem` | `true`: de camera klimt precies mee met de vloer waar Amir op staat, zonder het omhoogkijken van een klimlevel (`klimLift`), zodat hij op elke hoogte even hoog in beeld staat en je op een hoog terras niet steeds meer vloer ziet (Stad 17, Stad 18 en Co-op: Ishmul) |
| `rotsgrens` | `{huis, uit, dicht}`: een grens van rotsen die open en dicht kan, zoveel Amir vanaf de linkermuur van dat huis; Stad 26 (met een knop) en klein Kofara (altijd dicht) (`RGRENS`, `notities/verfhof.md`). Alleen in een level met `verfhof` |
| `vasteMaat`, `huisMargeL`, `rotslaag` | de wereld rekent op elk scherm met deze hoogte en de camera zoomt het verschil weg (`schaalH`, `maatRek`); een eigen marge links van het buitenste huis; de rotslaag in de verte zonder open `rotsgrens`. `vasteMaat` en `huisMargeL` alleen The Broken Tower, `rotslaag` ook klein Kofara (`notities/multiplayer.md`) |
| `view` | een getal van 0,5 tot 1: uitgezoomd spelen; een nieuw level krijgt standaard `view: 0.8` (zie `notities/velden.md`) |
| `camera` | `true` of `{voor, verken, vecht, telefoon}`: de meekijkende camera. Vooruitkijken in de looprichting, en op een laptop 0,75 onderweg en 0,8 in een gevecht; een telefoon houdt 0,8 en kijkt minder ver vooruit. Gaat boven `view`; in een arena neemt de arena-camera het over en geldt `view`. De standaard voor een nieuw level (Test 51 tot en met 55 en de Maker); in de sandbox de knop Meekijken (`CAM`, `camUpdate`) |
| `worp` | `'schaal'` zet de schaalworp aan: de hoek loopt op zolang je vasthoudt, van vlak tot 30 graden (`THR_HOEK_MAX`); zonder dit veld de twee trappen. In de sandbox de knop Worp onder Speerworp |
| `worpOmlaag` | `true`: pijl omlaag tijdens het spannen breekt de worp niet af maar mikt omlaag, tot 60 graden (`THR_OMLAAG`), voor een worp van een hogere laag naar beneden (alleen Test 71, zie `notities/speer.md`). In de sandbox de knop Aim down onder Speerworp; met `mikKeuze: true` kies je aan het begin en na R hoe het mikken werkt (`MIK`: streepje, zonder, vervagend, wiebel, trillen; ook de sandboxknop Aim) |
| `stof` | `true`: stof in de ogen, gebukt F vasthouden veegt stof naar een bandiet die Amir aankijkt; even blind, de volgende treffer telt dubbel (alleen Test 63, zie `notities/kit-ideeen.md`) |
| `nieuweRen` | de nieuwe ren (uit Grok) is de standaard in elk level, en het tempo van de looplus volgt de snelheid (`REN_NIEUW`, `renNieuwZet`, `renSprintZet`, `renFpsBasis`); `nieuweRen: false` geeft de oude ren, in de sandbox de knop Nieuwe ren (zie `notities/ren.md`) |
| `stokken` | `true`: Amir vecht met twee stokken in plaats van de speer (zie `notities/stokken.md`); met `stokKeuze: true` kies je aan het begin en na R of de counter een stun is of een gewone treffer (alleen Test 74); met `grondklap: true` de grondklap (omlaag plus aanval in de lucht), en met `gkKeuze: true` kies je het bereik en de schade (alleen Test 76); `gkCoop: true` geeft de grondklap de afkoeling van Co-op (`GK.koelCoop`, alleen Test 110) |
| `combo` | de draaislag van Full Circle (Mkuki): standaard aan in elk level, `combo: false` zet hem uit (zie `notities/combo.md`); met `comboKeuze: true` kies je aan het begin en na R Full Circle, Crushing, Wide, de oude drie steken of de duw (alleen Test 68) |
| `schild` | `true`: Amir heeft een schild, C (of de schildknop) houdt het op; het vangt alles van voren en net op tijd is het een parade (alleen Test 56, zie `notities/schild.md`) |
| `rand` | `true`: het level begint aan de rand. Geen rotswand en hut aan de start, de rechtergrens ligt `RAND.ruimte` (320) achter de start (een getal in plaats van `true` is die ruimte zelf) en de camera kijkt niet voorbij die grens (`randCam`, in `camUpdate`). De standaard voor elk nieuw level (Stad 1); de bestaande levels hebben het niet |
| `speerInHand` | `true`: Amir begint met de speer in de hand in plaats van hem voor zich uit de grond te pakken; de Level Maker nieuwstijl zet dit in elk level, de echte episodes hebben het niet |
| `executie` | `true`: elke dodelijke steek, worp of lage zwaai op een schildbandiet is de executie, in plaats van 1 op 5 en 1 op 3 (alleen Test 50, zie `notities/schildbandiet.md`) |
| `herhaal` | `true`: is de laatste schildbandiet weg (na de executie of de gewone dood), dan komt er na `EXE.herhaalWacht` een nieuwe aanwandelen, net buiten beeld voor Amir uit, met de vlaggen van de eerste schildman-spawn (alleen Test 50, `exeHerhaalStap`) |
| `wateren` | het water van `WATER`: `[{k, x, w}]`, `k` is `plas`, `poel`, `rivier`, `val` (van de rechterkant van een terras op `x`) of `bron` (met `hoog` in Amir); een poel en rivier laten je waden zoals de oude `water`, een rivier met `brug: true` krijgt een houten brug waar je droog overheen loopt. De rivier met de waterval (vooraan over de rand, standaard rustig, met `val: true` snel) is af: hij mag, met en zonder brug, in elk nieuw level (zie `notities/water.md`). Met `stroom: true` valt hij niet maar stroomt hij naar de camera, recht tussen de wanden met oeverplanten over de naad (alleen Test 87). De andere vormen (plas, poel, val, bron) staan nog alleen in Test 67. Met `k: 'trap'` valt water achter Amir langs van de linkerrand van een terras in het water eronder, een cascade (Stad 17). Met `op: true` ligt een plas, poel of bron op het terras eronder, met `brug: true` erbij een houten bruggetje en met `achter` water dat verder de diepte in loopt, achter het bruggetje langs (Stad 17, zie "water op een terras" in `notities/water.md`). |
| `zonnestralen` | bundels zonlicht om met de stokken in te mediteren: `[{x, h}]` (zie "de zonnestraal" in `notities/stokken.md`; alleen Test 77) |
| `kovu` | `true`: Amir draagt Kovu naast een andere stok, die je aan het begin kiest (`duoKeuze.kovuNaast`, alleen Test 104, zie "Kovu" in `notities/stokken.md`) |
| `levens` | zoveel levens bij de start in plaats van drie (`levensStart`; alleen Test 104, zes) |
| `onstKeuze` | `true`: aan het begin en na R kies je Lives of Invulnerable (`duoKeuze.onst`); de stoklevels |
| `vacht` | `true` (naast `broekKeuze`): bij elke start en na R kies je een van de zes outfits voor de stokken, broek en leeuwenvacht samen (`VACHT.outfits`, alleen Test 92, zie "de outfits van de stoktribe" in `notities/stokken.md`) |
| `wapenKeuze` | `false`: dit testlevel laat niet kiezen. Standaard kies je in elk level uit een testreeks (niet de tutorial) aan het begin en na R Mkuki met de speer of Bhubesi met de stokken, behalve als het level al `stokken` of `geenSpeer` heeft (`wapenKeuzeAan`, `wapenKeuzeLevel`, in het scherm van `duoKeuze`) |
| `nando` | `true`: je speelt N'dondo in plaats van Amir (`NAN`, alleen N'dondo: Test 1, zie `notities/nando.md`). Hem als vijand: een spawn `k: 'nando'` |
| `nandoTempo` | N'dondo met de snelle haal (`NAN_TEMPO`, N'dondo: Test 3). In Survival, Co-op en de sandbox staat dat altijd aan (`nanTempoAan`) |
| `nandoFix` | bovenop `nandoTempo`: de correcties aan zijn animaties (`NAN_FIX`, N'dondo: Test 4; in Survival en Co-op staan ze altijd aan) |
| `eindElite`, `nandoTune` | de dood van de elite speelt het level uit (nu alleen N'dondo), en het paneel N'dondo: tune (`NDO`) |
| `mfeTune`, `mfeVeld: [links, rechts]` | het paneel Mfezi: tune, en tussen welke x ze weer uit de grond komt (`MFE`) |
| `koereiger` | `'ishmul'` of `'raid'`: de witte vogel op de plekken van die map (`KOE.plek`, `notities/koereiger.md`) |
| `vredig` | `true`: geen vijanden, en ook geen vrije slangen of kalebassen die het spel anders bij lege `spawns` stuurt (Test 67) |
| `rocks` | keien om op te springen: `{x, s}` |
| `tonnen` | houten tonnen die breken: `{x, y, f, kalebas}`, of `put`/`luifel`/`kraam` met `a` (Amir van die put, losse luifel of kraam) in plaats van `x`; hoger op met `dak` (een dak of galerij van de stad, met `a` vanaf het midden van dat dak) of `zwever: true` (zie `notities/tonnen.md`) |
| `dierkooien` | dierenkooien: `{x, maat, doek, dier, f, achter, vg, s, dekking, kleur, open, id, deur}`, `maat` hoog/laag/slang, `doek` half/over, `dier` hyena/slang/bandiet, `open` `'bij'` of `'zegel'` (een zegel met `kooi: id`) laat het beest eruit als echte vijand, `nietOp: true` geen dak om op te staan, zonder `open` decor, `achter` decor op de stoep, `vg` voor de camera; `kistjes: [{x, f, achter, vg, s}]` het kistje onder het doek, opstap en sfeer; een spawn met `dak: 'kooi'` staat op een kooi (Stad 16, zie `notities/kooien.md`) |
| `wapenrekken` | houten rekken met speren: `{x, f, n}`, `n` speren (standaard en hooguit 4, een per touwlus), of `put`/`luifel`/`kraam` met `a` zoals bij `tonnen`; E pakt er een (zie `notities/wapenrek.md`) |
| `karavaan` | de karavaan (KV): `{stop, rit, kar}` (`kar`: `'groot'` of `'klein'`, zonder: de kleine bij twee of minder trekkende hyena's), de kar vertrekt `rit` links van `stop` en stopt met zijn midden op `stop`; de leden zijn spawns met `kv` (plek in Amir naast de kar) en eventueel `kvAchter: true` of `kvVer: true`; `opblokken` met `kv: true` zijn de tijdelijke opstapjes naar de daken, met `op` de hoogte van de galerij waar ze op staan; `staat: true` zet de kar meteen stil op `stop` (geen dak, geen melding, Test 110); `zakken: [soort]` zoveel Sack o' Fangs; `wankel: {zak, kooi}` een wiebelende zak (de slangsoort of `true`) en een kooitje (zoveel schorpioenen) die alleen door een grondklap tegen de kar vallen (zie `notities/karavaan.md`) |
| `spawns` | vijanden: `{x, k}`, `k` is groen/zwart/knock/scorp/hyenas/panter/fosfor/bandiet/kooiman/schildman/kruisboogbandiet/jasusi (met `goed: true` vermomd), met vlaggen per soort (zie `notities/velden.md`) |
| `goud` | `true`: een goudstuk per kill, een kalebas kost 5 goud in de winkel, goud en kalebassen gaan mee naar het volgende level (zie "goud" in `notities/episodes.md`) |
| `multikill` | kills binnen 3 s na elkaar zijn een reeks, met het snoer kralen, het woord, de stinger en vanaf de tweede kill 1 goud extra (in een level met goud). Standaard aan in elk level, `multikill: false` zet hem uit (zie `notities/multikill.md`) |
| `rapport` | na het level het levelrapport in het winscherm: kills, multikills, langste reeks, tijd en goud (in een level met goud). Standaard aan in elk level, `rapport: false` zet het uit (zie `notities/multikill.md`) |
| `kelder` | het kelderluik: `{x}`, de achterkant van de wig tegen een hoge leemmuur; het luik vliegt open als Amir eraan komt en E speelt het level uit, in plaats van `ends` (alleen Stad 14, zie "het kelderluik" in `notities/stad.md`) |
| `kelderZaal` | de kelderzaal: `{trap: {x}, plafond: {r}, palen, deuren: [{x}], bundel}`, met `lagen: 'kelder'`; een spawn met `kgat: i` breekt door deur i; een kooi met een beest is een gewone `dierkooien` (alleen Test 86, zie `notities/kelder.md`) |
| `eindDeur` | de einddeur: `{gevel, verdieping}`, die deur staat open en E ervoor (op een galerij) speelt het level uit, in plaats van `ends` (alleen Stad 9, zie "de einddeur" in `notities/stad.md`) |
| `munt` | de munt van de koning: `{x, y, vast}`; E pakt hem, en na het level is hij 25 goud waard (`GOUD.munt.waarde`, een keer per run, alleen met `goud: true`) |
| `kisten` | schatkisten: `{x, y, vast, goud, f}`, `y` en `vast` zoals bij de munt; E maakt hem open en `goud` (standaard 20) gaat bij je goud. Sterf je, dan is hij weer dicht (zie "de schatkist" in `notities/episodes.md`) |
| `kopgeld` | `true` (naast `goud`): een aanvoerder geeft 10 goud extra, Nyundo 25 (`GOUD.kopgeld`) |
| `schildKleur` | `true`: de makkelijke schildbandiet (`niveau: 'makkelijk'`) krijgt een bruin kleed (`SCHB_TINT`); een schildman-spawn kan ook zelf `tint` hebben |
| `bandArena` | `true`: het level is een bandiet-arena met de elite-garde (zie "de bandiet-arena") |
| `duoArena` | `{c, golven, pauze, eerste, niveau}`: een arena op de open savanne rond `c` (vaste camera, geen wanden); per golf tegelijk een kruisboogbandiet en een schildbandiet, elk willekeurig van links of rechts. De schutter schiet pas helemaal in beeld (`inBeeld`, `krbInBeeld`) en zijn bouten raken de schildman (`vriendVuur`, `krbPijlVriend`). Na `golven` golven is het level uit (Test 55 en 56, `duoTick`). Met `keuze: true` kies je voor het begin de lading van de schutter (`KRB_SALVO`, standaard 2 bouten en daarna 1) en het niveau van de schildman, in plaats van `niveau` (`duoKeuze`, alleen Test 56) |
| `vuur` | `{spoor, rol, kit, fakkel, fontein, stoot, keuze, spuw, doorrol, een, ritme, punten, schouders, mega, vaart, duw, bash, ademgloed}`: Amir is de vuurspuwer (samen met `stokken: true`). `spoor` is `'embers'`, `'drank'`, `'contact'` of `'geen'` (dan slaat hij in de ren), `rol: true` laat hem door zijn eigen vuur rollen, `kit: 'ontwerp'`, `fakkel: 'zwaar'` en `fontein: true` zijn de tweede kit, `stoot: true` (samen met `ritme`) is de schouderstoot, `keuze: true` laat aan het begin kiezen wat de rol door vuur geeft, `spuw: 'raak'` is de sterkere korte Blast en `doorrol: true` laat hem helemaal door zijn verkoolde grond rollen, `een: true` is de kit met een vuurlading in plaats van slokken, `schouders: true` (samen met `stoot`) geeft de schouderstoot van Mwenge 11 met twee charges en drie upgrades, `mega: true`, `vaart: true` en `duw: true` (samen met `punten`; `duw` ook met `stoot`) zijn Mega scorched, Momentum en de schouderduw van Mwenge 12, elk bij Play los aan of uit, `bash: true` (samen met `punten` en `stoot`) geeft de drie schouderupgrades van Mwenge 13 en `ademgloed: true` laat de vuurblokjes opgloeien zolang F vast is, `ritme: true` (samen met `een`) geeft een lichte tik en een zware klap, inademen en vuur na de rol en `vlam: 'oud'` houdt de vlam op de fakkel rechtop (Mwenge 1 tot 8; zonder dit veld de naslepende vlam) ; `finisher: 'altijd'` maakt van elke dodelijke klap op een bandiet de finisher en `finJoy: {x, hp}` laat Joyembe zonder wachten komen (`notities/brandende-bandiet.md`) (zie `notities/vuurspuwer.md`) |
| `bandietGolf` | een oplopende golf bandieten: `{van, tot, ramp, max, rij, dolk, niveau}`; `rij`: zoveel tegelijk, achter elkaar aan (Test 114: 3); met `niveau: true` komt een nieuwe rover alleen op de hoogte waar Amir staat, en telt een rover die op een ander niveau vastzit niet mee (Rivier 14) (zie `notities/velden.md`) |
| `duel` | per kooiman-spawn `{x, k: 'kooiman', duel}`; telt alleen met `kapot: false` (de oude kooiman): dan is standaard aan het 1-op-1 duel, `duel: false` de gewone kooiman (zie `notities/velden.md`) |
| `kapot` | per kooiman-spawn; zonder veld is hij de standaard-kooiman van Test 109 (zijn kooi breekt), `kapot: false` de oude (zie `notities/velden.md`) |
| `vermom` | per jasusi-spawn: `'man'` of `'vrouw'`, de spion loopt rond als gewone burger tot je dichtbij komt; `spion: true` is er zeker een, `false` een onschuldige, weglaten laat de knikkerzak kiezen (`JAS_BURGER`, Test 117) |
| `sloopt` | per jasusi-spawn: `true`, de spion duikt op zijn plek op (niet net buiten beeld), sloopt eerst de tonnen van het level en valt dan pas aan (`JAS_TON`, Test 117) |
| `bezig` | per jasusi-spawn met `sloopt`: zoveel seconden; hij staat al bij ton nummer `ton` (index in `tonnen`) te friemelen, en de tijd loopt pas als je hem ziet (`DEAL`) |
| `props` | decor: `{x, k, s, f, v}`, `k` uit `PROPS`, `f` spiegelen, `v` verre laag |
| `tussenErbij` | extra stukken in de tussenlaag bovenop `tussen: true`, in dezelfde vorm: de tweede rij van het dorp, `hut_rond_achter`, `hut_koepel_achter`, `erf_muur`; `d: 'mid'` de middenrij, en per stuk `fakkel`, `rook` of `vuur` (Test 106 en The Raid, zie "diepte in het savannedorp" in `notities/wegwijzers.md`) |
| `dorpLicht` | `true`: brandende ramen in de hoge koepel, een lichtplas onder elke fakkel, een slagschaduw van elke hut over de grond en een lichtrand van de zon op de hutten (`DORP`, Test 106 en The Raid) |
| `voorHutten` | de voorgrondhut: `[{x, k, s, f, zak}]`, een hut uit PROPS vlak voor de camera als silhouet met een lichtrand, parallax 1,45; vervaagt als Amir, een teamgenoot of een vijand er half achter staat (`VOORHUT`, Test 106 en The Raid, zie "diepte in het savannedorp" in `notities/wegwijzers.md`) |
| `tussen` | de tussenlaag (`TUSSEN`): `true` voor een vaste spreiding uit de levelnaam, of `[{x, k, d, s, blur, nevel, zak, par, f}]`, `k` een soort uit PROPS, `d` `dicht` of `ver` (de standaard per diepte staat in `TUSSEN.diepte`); niet in de stad of het regenwoud (alleen Test 103) |
| `village` | dorpsplaten uit `VILLAGE`: `{id, x, depth, flip}` |
| `gaps` | ravijnen: `{x, w}` |
| `water` | poelen: `{x, n}` met `n` = aantal middenstukken |
| `thickets` | doornbossen: `{x, n, seed}` |
| `terraces` | terrassen om op te klimmen: `{r, l, h}`; negatieve `h` is een trede in een gang, `grond: true` een hogere savannelaag, `look: 'leem'` een muur van leem in de stad (zie "de leemmuur" in `notities/stad.md`), `look: 'straat'` een verhoogd stuk straat, trede of hoge wijk (zie "de verhoogde straat" in `notities/stad.md`) (zie `notities/velden.md`) |
| `holtes` | gangen onder de grond: `{r, l, diep}`, een ravijn erboven is de ingang, een gat met treden de uitgang (zie hieronder) |
| `putten` | ravijnen in de vloer van een gang: `{x, w}`, helemaal binnen een holte (zie "put") |
| `zuilen` | zuilen met een hoogte in een ravijn of put: `{x, w, h}`, `h` van -250 tot 180 boven de grond of de vloer (zie "zuil met een hoogte") |
| `ledges` | richels aan een wand: `{x, h, s}`; met `f` gespiegeld (vlakke kant rechts, punt naar links, botsing naar links van `x`), met `achter: true` achter de schacht-wand getekend (zie "De schacht"), met `look` de kleur (`rots` standaard, `sneeuw`, `savanne`; in de Maker de keuze Kleur bij een richel) |
| `zwevers` | zwevende savannelagen: `{r, l, h, onder, look}`, een dik savanneblok in de lucht met lucht eronder; `h` de looplijn bovenop, `onder` de onderkant (de ruimte eronder; onder `CHAR_H` kruip je er gebukt onderdoor), `look: 'rots'` tekent het als een rotsoverhang (zie "zwevende savannelaag"), `look: 'hout'` als de houten vloer van een huis (zie "de houten vloer" in `notities/stad.md`) |
| `grotten` | rotsgebieden als raster: `{x, cel, y, grid, ...}` (zie hieronder); met `schacht: true` is de wand de plafondvulling met de tanden erlangs in plaats van de terrasplaat (zie "De schacht") |
| `start` | waar Amir begint (wereld-x); zonder dit veld op 0. Voor een schacht waar hij tussen de wanden start in plaats van ernaartoe te lopen; met `startOp: true` begint hij bovenop het terras onder de start in plaats van op de grondlijn (Stad 17) |
| `plafond` | de rots boven je als hoogtelijn: `[{x, y}, ...]` (zie hieronder) |
| `muur` | de rotswand met het rune-symbool: `{x, speer}`, of met `soort: 'grot'` de rotsboog met de kei (zie hieronder) |
| `hppotions` | drinkkalebassen: `{x, y}` |
| `oudeSperen` | losse oude speren op de grond: `{x, n, f}`, `n` hoe vaak nog (standaard 3); het level begint met een lege rug (alleen Test 65, zie `notities/oude-speer.md`) |
| `skeletten` | een zittend skelet met een speer erin: `{x, f}`, `x` is het midden van het skelet, `f` spiegelt; E bij de schacht trekt hem eruit (zie hieronder) |
| `tekens` | speertekens: `{x, v, f}`, `v` is `teken`, `gebroken`, `gekruist`, `jagers` of `kalebas`, `f` spiegelt; decor, behalve dat het mes de kalebas lossnijdt |
| `fakkels` | geanimeerde wandfakkels: `{x, y, s, f}`, `x` de schacht, `y` de hoogte van de voet boven de grond in Amir (0 = op de grond, hoger = tegen een wand), `s` schaal, `f` spiegelen; brandend decor met gloed, vonken, schaduw en vuurgeluid (zie "fakkel") |
| `zweepKeuze` | `true`: voor het begin kies je de oude, de nieuwe, de nieuwere zweepman of nieuwer schreeuw (`ZWM_NIEUW`, `ZWM_NIEUWER`, in het scherm van `duoKeuze`); alleen Test 58 en 59 (zie `notities/zweepman.md`) |
| `zegels` | zegels plat in de grond: `{x, ravijn, sluit, breed, muur, speerval, teken, vijand, plafond, rijs, poort, kooi, speer, verstop, onzichtbaar, veeg, dak}`; `kooi` opent de dierenkooien met die `id` en `open: 'zegel'`; met `onzichtbaar` is er niets van te zien tot iemand erop stapt (dan gaat hij aan en verschijnt hij), met `dak` ligt hij boven een gang op de savanne in plaats van op de gang-bodem, met `verstop` ligt hij onder het zand tot de lage zwaai hem blootveegt, `veeg` kiest de onthulling (standaard de wolk, traag en middel), `veegDuur` en `veegMaat` het tempo en de grootte, `vloer` de kleur van het zand (zie `notities/velden.md`) |
| `poorten` | stenen bogen uit `design/boog/`: `{id, x, k, f, y, s, look, hek, wand, wandF, wandH, wandX, regie, bij}`, `look` steen, sneeuw of savanne (zonder: sneeuw in een winterlevel), decor; een zegel of rune met `poort: id` opent hem en dan komen de spawns met `poort: id` eruit (zie "poort"); `hek` een valhek dat optakelt, `wand` een rotswand erachter (`true` de kale wand, of een soort uit `HEK_WANDEN`: `kaal`, `spits`, `pieken`, `zuilen`, `boog`, `grot`), `wandH` zijn hoogte en `wandX` een verschuiving, allebei in Amir, `regie` vanzelf open als hij in beeld komt (of bij `bij`) met Amir vast tot de vijand eruit is (zie "het hek van de poort") |
| `rotsen` | losse rotsen als decor: `{x, soort, groot, y}`, een van de platen onder een rune (`spits`, `pieken`, `zuilen`, `boog`) zonder schijf, `x` de linkervoet, `groot` de hoogte in Amir, `y` een vaste vloer; getekend achter de plateaus, zodat een zwever erin kan snijden (zie `notities/decor.md`) |
| `rijzers` | steen dat uit een ravijn omhoog komt: `{id, r, l, tot, van, v, wacht, duur}`, `id` de naam waar een zegel of een rune (`doel: true`) met `rijs` naar wijst, `tot` en `van` de bovenkant boven en beneden (standaard -1 en -900), `wacht` seconden voor hij begint, `duur` seconden boven voor hij terugzakt (zie "rijzende grond"); met `zak: true` staat hij boven en zakt hij onder Amir weg; `look` de bovenrand (`savanne`, `rots`, `sneeuw`, `zwart`) en `kleurVanaf` een hoogte waaronder het blok zwart blijft; in een put (`putten`) is de gangvloer zijn grond (Test 48) |
| `stad` | de Sahelstad: `{paleis, seed, gevels, galerijen, kramen, voet, trappen, volk}`; `volk: [{x, k, kleur, f}]` dorpelingen op de stoep die verdwijnen als er gevochten wordt (zie "stadsvolk" in `notities/stad.md`); `luifels: [{x, kant}]` de luifel van de put zonder put (zie "de luifel bij de put" in `notities/stad.md`), of `luifels: [{gevel, wand, h, voet, maat, kleur, zak, worp}]` de springdoek aan de muur van een huis (zie "de springdoek" in `notities/stad.md`), `trappen: [{gevel, kant, niveau, balkon}]` een houten buitentrap achter een huis langs (E, zie "de stadstrap" in `notities/stad.md`), gevels van 1 tot 4 hoog met een beloopbaar dak (met `aan: true` of `aan: 0.5` staat een gevel op elk scherm tegen het huis rechts ervan, of met een steeg van zoveel Amir, zie "huizen tegen elkaar" in `notities/stad.md`), houten galerijen, kramen (`riet` draagt, `doek` veert) en de straattegel in plaats van de grondrand; met `lagen: 'stad_dag'` (Stad 1, zie `notities/stad.md`). Een galerij en een dak zijn ook de vloer van een vijand (`stadVloerBij` in `vloerBij`): een spawn met `dak: 401` (de hoogte) of `dak: true` staat erop en de rand houdt hem tegen; de camera klimt mee |
| `stadswachten` | de stadswacht van Ishmul: `[{x, f, y, rol, variatie}]` (`houding` en `praat` doen niets meer), `variatie: false` alleen ademen, `f` spiegelen, `y` hoger dan de grond `rol` `wc` of `poort` voor de wachten van de Water Court met een eigen E en stem (zie "de stadswacht" in `notities/stad.md`); alleen in Co-op: Ishmul |
| `stadLopers` | de dorpeling met de zak en de waterdraagster op een straat van de stad: `{drp: {pad: {r, l}, kijk: [x], deuren: [gevel]}, wd: {pad, deuren}}` (alleen Stad 18, zie "Stad 18" in `notities/stad.md`) |
| `arenaPlaat` | de arena van Co-op: `{x}`, het midden van de plaat uit `design/arena/` (ARN, Stad 19); met `strook: true` is hij een stuk van een groter level en geldt hij alleen in de buurt (`ARN_COOP.zone`, Co-op op Ishmul zet dat zelf); met `leeg: true` de lege arena zonder publiek (`achter4_leeg.webp`, The Snake Pit); met `tweeLaags: {bres: 1, 2 of 'zak', puin}` een bres in de looprand waar je doorheen valt (ARN_BRES, zie "Twee lagen" in `notities/multiplayer.md`); `laag: true`: het beeld zakt zodat de vloer uitgezoomd tot de onderrand van het scherm loopt (`arnZak`, Stad 19 en Co-op) |
| `bresKnop` | `true`: linksboven de knoppen Breach (off, 1, 2, bag) en Rubble (on, off), die `tweeLaags` vervangen (Stad 19) |
| `andre` | `true`: linksboven de knop Play as Andre, dan bestuur je Andre, de huurling, in plaats van Amir om zijn animaties te testen (Stad 19); `'vast'`: meteen Andre, zonder knop, met de legenda rechtsboven (Test 112) (ANDRE, zie "MVP in de arena" in `notities/andre.md`) |
| `arenaMeester` | de arenameester: `{arena}`, waar hij staat in plaatpixels van de arena (AM, Stad 19, zie `notities/arenameester.md`); met `les: 'slangen'` de les van The Snake Pit (`AM_LES`, TUT_3): hij staat op de looprand en geeft rondes met slangen |
| `opblokken` | opstapjes tegen een muur: `[{x, k, f, arena, richel, walk}]`, `k` `laag`, `midden` of `hoog` (0,6, 1,2 en 1,8 Amir: elk vanaf de vorige te halen), `arena` een x in plaatpixels van de arena in plaats van `x`, `richel: true` een zwevende richel in plaats van een blok, `walk` een eigen looplijn in Amir (OPBLOK, Stad 19, en Co-op met twee lagen). Een sprong haalt zo'n 0,74 Amir: houd een stap op 0,6 of minder |
| `kind` | het kind met de vlinder: `{pad: {r, l}, x}`, hij rent tussen `pad.r` en `pad.l` heen en weer en begint op `x` (zonder: het midden); alleen Ishmul, in de Water Court (zie `notities/kind.md`) |
| `martine` | Martine, de gifvrouw: `{x, l, r}`, haar plek en de wanden van de kamer (de geest in de droom komt op aan de kant met de meeste ruimte); alleen voor de designer (zie `notities/martine.md`, Test 111) |
| `binnen` | de binnenkant van huizen: `[{gevel, r, l, deur, verdieping, deurH, deuren, ramen, palen, ladders, bogen, winkel, planken}]`, elk een eigen strook ver van de straat; E voor het deurgat van gevel `gevel` en je staat binnen bij de deur `deur` (recht, net als buiten), E daar en je staat weer buiten; met `verdieping: 1` zit die deur op de eerste verdieping, je gaat erin vanaf een galerij of balkon en komt binnen uit op de houten vloer van die hoogte (`deurH`); `deuren: [{deur, verdieping, gevel}]` geeft een kamer meer deuren naar buiten, elk twee kanten op, ook in een ander huis (beneden erin, boven eruit); `bogen: [{x, naar}]` is de binnenpoort, de ronde boogdeur naar een volgende kamer (een kamer met `gevel: null` heeft geen deur naar buiten); een ladder werkt als de stadstrap. Een spawn met `vloer: 450` staat op die verdieping. Stad 7, en de Maker nieuwstijl bouwt het uit Binnen-cellen (zie "binnen" in `notities/stad.md` en `notities/maker.md`) `winkel: {x, seed}` zet links een winkel (toonbank, schap, marktman, E opent het winkelscherm), `winkel.kivuli: true` zet Kivuli vast in die winkel (een Co-op episode, zie "Kivuli in een level" in `notities/multiplayer.md`; een nieuw level met winkels geeft hem aan gemiddeld 1 van de 4 winkels), `planken: [{x, h, soort, seed}]` planken met spullen aan de muur; de seed bepaalt hoe het eruitziet, dus geef een nieuw level een nieuwe (zie "de winkel" in `notities/stad.md`) |
| `straten` | een stadje van losse straten: `{start, doel, aanvul, knopen, lijst: [{id, naam, r, l, knoop}]}`; elke straat een eigen strook (van `r` naar `l`), met `muur` heeft elke straat knooppunten (twee of meer, met `m` voor een middelste) met een poort de diepte in en een pad naar voren, dood op een leemmuur aan elk eind (zie "knooppunten" in `notities/stad.md`); rechtsonder een minimap op een laptop, een straat vult zich aan na `aanvul` seconden weg, en bij `doel` kills is het level uit (geen `ends` nodig, `doel: 0` is geen einde). Sandville en Oaktown (zie `notities/oaktown.md`). Een nieuw level met straten krijgt altijd `raster: true`, en alleen rechte straten: elke straat is een rij of een kolom op de kaart, nooit schuin. Een stadje met straten is altijd een raster; de hoekpoort is weg |
| `hangstammen` | de hangende stam: `[{x, h, breed}]`, `x` het midden, `h` de looplijn boven de grond (standaard 190), `breed` als deel van een Amir (standaard 2,2), `tweede` na hoeveel seconden de tweede liaan vanzelf knapt (standaard 3, `false` nooit: dan blijft de schuine stam een helling); een liaan doorslaan laat hem vallen (Test 82 en 83, zie "de hangende stam" in `notities/wegwijzers.md`) |
| `holstammen` | de holle stam: `[{x, s, n, vlieg, hol, anker}]`, `x` het midden (met `anker: 'r'` de rechterkant; de breedte schaalt met het beeld zoals een kei), `hol: {dx, inhoud, h, kruis}` een verstopt hol in de binnenwand dat in vier slagen openbreekt (`inhoud` kalebas of goud: E graaft en vindt het; `ruimte`: een lege ruimte; `uitzicht`: een gat waardoor je naar buiten kijkt; `ingang`: E kruipt in een eigen hol met een kalebas of met `vondst: 'kist'` een schatkist; `kruis` een rood kruis, alleen testlevels), `s` de grootte (1 standaard, 2,25 Amir hoog; rond 0,45 kruip je erdoor), `n` hoe vaak het middenstuk erin zit (0 tot 3, standaard 0,5), `vlieg: true` de variant met vuurvliegjes; readLevel zet er een onzichtbare zwevende laag onder (bovenop lopen, plafond binnen), zoals bij de kruipstam; `boma: true` legt er een wal van doorntakken op en maakt het dak te hoog om over te springen (Test 93 en The First Hunt, zie "de holle stam" in `notities/wegwijzers.md`) |
| `holstamSoort` | het hout van de holle stam: `'savanne'` (droog gebleekt hout, `HOLSTAM_SOORT`, platen in `design/savanne/holstam/`); zonder veld het regenwoud (alleen The First Hunt) |
| `zwammen` | losse paddenstoeltjes op de grond: `[{x, k, v, s, f}]`, `k` paddo of gloei (lichtgevend), `v` de tweede paddo, `s` grootte; uit de kit van de holle stam (alleen Test 93, zie "de holle stam" in `notities/wegwijzers.md`) |
| `schachtbomen` | de schachtboom: `[{x, s}]`, `x` het midden van het gat, `s` de grootte; er hoort een holte onder te liggen, readLevel zet het gat (`gaps`) en de muur (een zwever met look `geen`) er zelf bij (alleen Test 95, zie "de schachtboom" in `notities/wegwijzers.md`) |
| `takel` | een takelwiel met een hangend plateau; sla het rad met je speer, het plateau draagt en veert (zie `notities/velden.md`) |
| `inham` | een uitgeholde gang onder een zwever: `{r, l, hR, hL, onder, gat, seed}`, van de open kant `r` naar het diepe eind `l`; de achterwand van De Holle Berg, een grillig kleiplafond dat van `hR` naar `hL` zakt en een gat op `gat` van `l`. Alleen decor: de botsing is die van de zwever met dezelfde `onder` (alleen Test 101, zie `notities/velden.md`) |
| `maskers` | geverfde stukken die een deel van het level verbergen: `{id, look, vakken}` (zie `notities/velden.md`) |
| `zakplafond` | stukken rots die zakken: `{r, l, rust, dicht, v, schok, duw}` (zie `notities/velden.md`) |
| `speervallen` | speren in de rotswand: `{x, h}`, `x` de klif waar hij in zit (uit `cliffs`), `h` de hoogte in Amir (standaard 0,82); een zegel met `speerval` schiet hem los (zie "speerval") |
| `runes` | ravijnen met een rune op een rots ervoor: `{x, breed, rots, groot, hoog, doel}` (zie `notities/velden.md`) |
| `fg` | strook waarover de voorgrondbegroeiing ligt: `{from, to}` |
| `voorgrond` | de onscherpe laag vlak voor de camera: `{stroken: [{van, tot, dicht, struik, kei}], los: [{x, k, s, f}]}`, `k` uit `VG_SOORT`; los van `fg`. Zonder dit veld krijgt het level de standaard, met `false` heeft het er geen, met `'stad'` de stadsvoorgrond (De Gouden Poort, zie `notities/voorgrond.md`) |
| `silhouet` | `false`: een regenwoudlevel zonder de silhouetten voor de camera (bladerdak bovenin, struiken onderin); zonder dit veld heeft elk level met een regenwoud-uitzicht ze vanzelf, ook met `voorgrond: false` (zie `notities/voorgrond.md`) |
| `arena` | het veld van de eindbaas: `{c}` |
| `cliffs` | de afsluitende rotswand: `{x}`, staat altijd achter `ends`; met `s` groter getekend (`s: 2.3` in The Dye Yard, zodat de top buiten beeld valt), de voet zakt dan dieper (`CLIFF.sinkGroot`) en wordt op de grond afgeknipt; de grens blijft op `x` |
| `ends` | de fakkels die het level uitspelen: `{x}` |
| `npcs` | dorpelingen: `{x, k, f, s}` |
| `tips` | tekst onderweg: `{x, t}` |
| `loopPutten` | de loopput: `[{x, s, f, soort}]`, `x` het midden, `s` de grootte, `f` spiegelen, `soort: 'stad'` de leemput (zonder: de savanneput); een lage put om op te staan, readLevel zet er een onzichtbaar loopvlak op dat vijanden tegenhoudt als een kei (`LOOPPUT`, alleen Test 97, zie `notities/stijlproef.md`) |
| `wanden` | een stuk verhoogde straat als decor achter een trap: `[{r, l, h, vloer}]`, zonder botsing, getekend voor de treden, zodat een watertrap met `naar` ernaast als hoge val omlaag kan (Stad 17, zie "de hoge val naast de trap" in `notities/water.md`) |
| `tempels` | de tempel: `[{x, f}]`, `x` het midden van het plateau, `f` spiegelen; de treden legt het spel zelf (`tempelLeg`, onzichtbare opstapjes 28 tot 112), en in Co-op komt er per ronde misschien een kalebas op het altaar (`TEMPEL`, voor The Raid; alleen Test 105, zie design/savanne/tempel/README.md) |
| `raid` | de stukken van The Raid: `[{k, x, f, kei, open}]` (de map van Co-op, `MP_RAID_LEVEL`, en Test 105), `k` `wal`, `rots`, `tent` (of als decor `tentgroot` en `tentsmal`, de smalle eenpersoonstent), `x` het midden van het kader, `kei: false` de linkeropening van de rots open (met gruis), `open: true` de tent met de flappen opzij, `schaal`, `kleur: {draai, verzadig, licht}` en `spawn: false` een tent als decor (kleiner, het doek in een andere kleur, geen spawnplek), `voorDecor: true` tekent het stuk na de planten en struiken, `voor: true` met `zak` (Amir) zet het stuk lager voor de personages als voorgrond (de smalle tent als grens van The Raid, met `rechtsWall` en `randZicht` op het level: de camera kijkt zoveel voorbij de grens); de botsing legt het spel zelf (`raidLeg`, `raidPlats`; alleen Test 105, zie `RAID`) |
| `kopjes` | rotsen met richels: `[{x, soort, s, f, richels: [{dx, h, breed}]}]`, `soort` kopje, tafel, spleet of geen (alleen richels); de rots is achtergrond, elke richel is een loopvlak (`h` de looplijn, `breed` in wereld, `dx` vanaf het midden van de rots) met een onderkant, zodat je eronder door kunt; de platte top van de tafel draagt ook. Een treetje hoger dan zo'n 180 haalt Amir niet met een sprong (`KOPJE`, alleen Test 97, zie "Rotsen met richels" in `notities/stijlproef.md`) |
| `mentor` | de mentor van de tutorial: `{spoor, finish, prijs, win, verlies, vallen, stations: [{zeg, seg, ok, eis, nog, kijk, terug, race}]}`; zijn spoor komt uit `tools/mentor_opname.js` (met `--level 2` en `--level 3` voor The Spear en The Blind Strike, zie `notities/tutorial.md`); The Blind Strike heeft er stations met `reflex`, `combo` en `proef` en doelen met `pop` |
| `toegang` | de toegangspoort: `{x}`, de linker zijpoort van de arena los op de grond, x het midden van de opening; dicht tot de proefbandiet (een spawn met `proef: true`) dood is, dan speelt hij onder de boog het level uit in plaats van `ends` (alleen The Blind Strike, zie `notities/tutorial.md`) |
| `rolWorp` | `true`: de rol-worp ook in een tutorial (in `TUT_LEVELS` staat hij anders uit, `tutAan`); hoort bij `stof: true` (The Blind Strike, The Snake Pit) |
| `rolLes` | `true`: de rol-worp leren: een timingbalk boven Amir tijdens de rol, een tikje en een tingel, en een grotere ster bij het perfecte venster (`ROL_LES`, The Blind Strike) |
| `balkNiet` | rij ids van vakken die in dit level niet op de actiebalk komen (`['zwaai']` in The First Hunt) |
| `stokLes` | `true`: de les met de stokken (`STOK_LES`): altijd onsterfelijk, zonder het keuzescherm met levens. In `mentor` horen daarbij `stok`, `stil`, `naam` en `naarZeg`, en per station `sles` en `mannen` (`notities/stokkenles.md`) |
| `fcLes` | `true`: de draaislag van Full Circle staat aan buiten Co-op, voor de les (`fcModus`, The Blind Strike en Test 116), met de gouden ring |
| `kitKeuze` | `true`: op het keuzescherm ook de spullen van Duka kiezen die je al gekocht hebt (`kitKeuzeAan`, `kitNu`, `duoKeuze.kit`; Joyembe: Test 2), zie "Het keuzescherm". Zonder keuze heb je de kit van Survival |
| `fcProef` | `true`: de bandiet en de schildbandiet komen om de beurt om Full Circle op te oefenen (`FC_PROEF`, Test 116) |
| `hinderlagen` | de hinderlaag van Co-op: `[{x, vecht, shots: [{x, h, t, poort, deur, kelder}]}]`, een lijn op `x` tot het hele team er levend is, dan de regie langs de shots en het gevecht; een spawn met `hl` en `shot` komt binnen op zijn shot (alleen de Co-op episode The Smugglers' Cellar, zie `notities/multiplayer.md`) |
| `banSheet` | `true`: de gewone bandiet uit sprite sheets in plaats van losse frames (`BAN_SHEET`, alleen Test 107, zie `notities/sprite-sheets.md`) |
| `pijlen` | rode pijlen in de lucht die iets aanwijzen: `{x, t}`, alleen voor testlevels (Test 47) |

### Een level toevoegen (alleen na toestemming)

1. De definitie erbij, na de laatste van die reeks. Zet er `view: 0.8` in: een nieuw level
   staat standaard op die laptop-zoom (zie het veld `view`). De bestaande episodes blijven staan
   zoals ze zijn (rule 1), dus pas hun view niet mee aan. Zet er ook `hpBalk: true` in: elke
   vijand en Amir krijgt in een nieuw level een health-balk (zie "health-balk"). Zet er ook
   `slangEenKlap: true` bij: slangen blijven in een nieuw level altijd in een klap dood. En `hyOmkeer: true`: hyena's draaien na hun uitval om in plaats van het level uit te rennen. En `zicht: true`:
   een vijand ziet je dan alleen als er niets tussen zit (zie "zicht"). En `sneak: true`: de
   sluipaanval, een mens-vijand hoort je achter zijn rug in plaats van je te zien (zie "sneak"). En `camera: true`: de
   meekijkende camera (zie het veld `camera`); een arena-level mag het ook hebben, daar neemt de
   arena-camera het over. En `dakRand: true`: wie op een dak staat, staat niet half naast het huis in de
   lucht (zie het veld `dakRand`). De Maker nieuwstijl doet dit al zelf. En `rand: true`: geen rotswand
   en hut aan de start, Amir begint aan de rand van het level en de camera kijkt er niet voorbij
   (zie het veld `rand`). Dat geldt voor elk nieuw level vanaf nu; de bestaande levels houden hun
   rotswand (rule 1, en een speerval zit in die wand). De Maker had al een kale start (`kaleKlif`).
   Speelt het level op de savanne, dan krijgt het ook `savGrond: true` (de kleigrond met de grasvloer) en
   alleen de nieuwe savanne vegetatie (`acacia*`, `baobab_*`, `dood_*`, `struik_a/b/c`, `gras_a/b/c`), nooit de
   oude grond of oude planten. Dat geldt op verzoek van de opdrachtgever (30-11-2026) voor elk nieuw level en
   elk nieuw testlevel. Sinds 26-12-2026 heeft elk echt savannelevel de kleigrond; alleen de oudere testlevels houden de oude grond.
   **Alles wat groeit, groeit uit de grond** (Tom, 31-12-2026): een savannelevel krijgt `plantVoet: true` (`PLANTVOET`, zie "de voet
   van een plant" in `notities/wegwijzers.md`). Leg de lage strook `gras_c` nooit voor een stam (dan komt de boom onder het gras vandaan),
   zet geen plant op de rand van een terras, en laat een lagere laag onder een hogere ophouden, niet op dezelfde x. `levelcheck.py`
   let hierop (`op de grond`). Loop na het bouwen het hele level af op het volle scherm: elke voet, elke terrasrand.
   Hutten en de stukken van The Raid krijgen daar vanzelf voetdecor (graspollen op sommige hoeken van de voet en los gras
   over de grond, `VOETDECOR`): zet dus niet zelf een rand gras of stenen langs de voet van een gebouw, dat maakt van de
   rechte naad een nieuwe lijn (op verzoek, 04-12-2026; zie "het voetdecor" in `notities/wegwijzers.md`).
2. De naam in de array van die reeks (`KLEI_LEVELS`, `WIJK_LEVELS`, `TEST_LEVELS`, `STOK_LEVELS`, `VUUR_LEVELS`, `RW_LEVELS`, `TUT_LEVELS`, `BAB_LEVELS`, `MUR_LEVELS`, `REI_LEVELS`, `REINA_LEVELS`, `REINA_OUD_LEVELS` of `STAD_LEVELS`).
3. Een ondertitel in `SUBS`, op de naam van het level.
4. Een eigen uitzicht in `SCENES` als het level er anders uit moet zien.
   De voorgrond komt er vanzelf bij (zie hierboven); zet alleen een eigen `voorgrond` als het level
   daar iets mee wil.
5. `python3 tools/levelcheck.py` draaien, en elke FOUT oplossen voor je commit (zie
   hieronder).

### Een episode toevoegen

Die vijf stappen, plus: een knop in `menuEpisodes` (het scherm Campaign, onder Single Player in `menuChoose`;
een nieuwe testreeks die geen echte episode is krijgt juist een knop in het Test Lab, `menuLab`,
met een Back-knop met de klasse `menulab`; een reeks voor een elite-vijand of baas, zoals Reinier, Baboon tests en Murghtaan, krijgt
zijn knop in Elite tests, `menuElite`, met een Back-knop met de klasse `menuelite`), een eigen `menuXxx`-blok in de
HTML naar het voorbeeld van `menuTest`, en die aanmelden in `buildCards`,
`markCards` en `showMenu` (die kiezen nu tussen `cardsKlei`/`menuKlei`, `cardsBab`/`menuBab`,
`cardsStad`/`menuStad` en `cardsTest`/`menuTest`, en `toMenu` ook), en de reeks in `tools/speelrobot.js`,
`tools/runecheck.js` en `tools/beeldgelijk.js`. De Terug-knop van een episodescherm krijgt de klasse `menuepisodes` (terug naar
Episodes), niet `menuback` (dat gaat naar het Levels-scherm). De speelknop roept
`runReset(); startKeuze(() => beginPlay('normal'))` aan (zie "Het keuzescherm" hieronder). The Clay City loopt anders: als solo
Co-op episode met de kit en de winkel van Co-op en een keuze van wapen en moeilijkheid (`kleiSpeel`, `kleiCoopStart`).

### Een vijand of prop toevoegen

Tekencode en gedrag erbij, opnemen in `PROPS`, `VILLAGE` of de dierenlijst, en
knoppen in de sandbox. Staat het op de grond met een brede voet (een gebouw, een grote
rots, een tent), zet dan `naad: true` in zijn regel in `PROPS`: dan krijgt het voetdecor op de hoeken (`voetDecorProp`), net als
de hutten. Een nieuw design voor zo'n stuk laat je bij voorkeur al met een onregelmatige voet schilderen (zand, puin en gras
eromheen in de plaat zelf) in plaats van een rechte onderkant: de rechte naad met de grond is een open probleem. Kies de soort (vast, los, plant of ver, zie "wat mag waar") en zet hem in
de vijf functies die daarbij horen. Pas daarna is de vraag aan de orde of er een level bij moet.
Laadt de soort niet in elk level, laad hem dan lui: een idempotente `xxxLaad`, een `xxxLaadLevel(lv)`
die in het level kijkt, een regel in `laadLevel` (die `setLevel` en de Test van de Maker allebei
aanroepen) en een aanroep in `startSandbox` als hij daar een knop krijgt. Nooit bovenaan het bestand
laden, zodat het menu er niet op wacht (zie `notities/laadpoort.md`, "lui laden per level").

## De Maker nieuwstijl

De enige bouwer in het spel (de oude bouwer, Level maken, is weg): een grid waarin je per cel schildert wat er is,
dat de Test meteen als level speelt (`mkNaarLevel`). Hij staat helemaal los van de levels. Hoe hij in elkaar zit, wat de controle meldt en welke knoppen een vijand heeft:
zie `notities/maker.md`. Na een wijziging aan de Maker draai je `tools/makertest.js`.

**Het palet en het paneel blijven kort.** Elk gereedschap in `MK_TYPES` en elke vijand in `MK_VIJANDEN` zegt met `groep`
waar hij in het palet staat (een pad zoals `objecten/takel`; de namen staan in `MK_CATS` en `MK_GROEPEN`), en de boom
bouwt zichzelf daaruit (`mkPaletBoom`). Geen enkele categorie, groep of flyout heeft meer dan `MK_PALET_MAX` (6) items,
en het paneel rechts niet meer dan zoveel rijen buiten een inklapbaar kopje (`details.mkklap`, zoals bij de poort en de
rijzer). Een nieuw item zonder `groep` landt vanzelf in Overig, en `tools/makertest.js` (de controle `maat`) geeft FOUT op
Overig, op een groep zonder naam, op een te volle groep en op een te lang paneel. Voeg je iets toe, dan deel je het dus in,
en loopt een groep of paneel daarmee over de maat, dan splits je die in dezelfde pull request (een nieuwe groep in
`MK_GROEPEN`, of een kopje in het paneel) en zeg je achteraf hoe je het ingedeeld hebt.

## Sandbox

De vrije testmodus: vlakke grond, een leeg level, geen vijanden en geen levens. Een knop
erbij is een `<button>` in `<div id="sandbox">` plus de afhandeling in de sandbox-sectie,
in het juiste tabblad (`.sbcat`). Zie `notities/sandbox.md`.

## Het keuzescherm: wapen en levens (26-12-2026)

Elk level uit een testreeks (`keuzeReeks`: Test, Sticks, Mwenge, Rainforest, Reina, City, Baboon, Murghtaan) vraagt bij Play en
bij het volgende level twee dingen in `#duokeuze`, en Reinier ook (`reiKies`):

- **Weapon:** Spear, Sticks of Torch (`duoKeuze.wapen`: speer, stok, vuur), dezelfde drie als in de lobby van Survival.
  `wapenKeuzeLevel(level)` (bovenin `restart`) zet het op het level, zoals `mpWapenLevel` in Multiplayer; de oude waarden
  komen terug uit `_wapenOud`. De fakkel krijgt het vuur van Mwenge 13 met `basis: true`: zonder de drie schouderupgrades,
  zoals aan het begin van Survival. Speren oprapen kan alleen met de speer (`stokGeenSperen`).
- **Amir:** Lives of Invulnerable (`duoKeuze.onst`, `onstKeuzeAan`). Dit gaat voor `onsterfelijk: true` in het level.
- **Duka's wares** (alleen met `kitKeuze`, Joyembe: Test 2): kaarten met de wapens, upgrades en charms uit de winkel (`MPC_WINKEL`) die bij het
  gekozen wapen horen (`kitWaren`, `kitTeken`). `kitKies` volgt de regels van de winkel: wat nodig is komt mee (Lion Claw neemt Hardwood mee), wat niet
  samen kan gaat eruit, een ding met trappen klik je door, en een derde speciale speer neemt het Extra spear slot mee. `kitBouw` (in `wapenKeuzeLevel`) zet
  de keuze in `kitNu`, en `mpKoop` geeft die buiten Multiplayer terug alsof hij gekocht is. Niet erbij: revive, voorraad, en van de kalebas alleen
  Strong brew. Een nieuw ding in de winkel staat er vanzelf bij; leest het `pvp.coop.koop` in plaats van `mpKoop()`, dan doet het hier niets.

Een level dat zelf een wapen heeft (`stokken` of `vuur`) of `wapenKeuze: false` vraagt geen wapen: een Mwenge-level geeft dus
vanzelf de vuurspuwer en een stoklevel de stokken. De rest van de rijen (de instellingen van een los level) staat eronder. De
keuze blijft staan (`amir.duoKeuze`); in de pauze kies je opnieuw. De tutorials en de Test van de Maker vragen niets.
Nakijken: `node tools/rooktest.js --wapen vuur` (of `stok`) speelt elk testlevel met dat wapen.
