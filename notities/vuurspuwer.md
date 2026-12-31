# De vuurspuwer

**Het nieuwste ontwerp, de basiskit van Mwenge 10 en de upgrades staan in `notities/vuurspuwer-kit.md`.** Botst dat met iets hieronder, dan geldt dat.

Een derde manier om Amir te spelen: een fakkel en een mond vol drank. **Een proef** (22-12-2026), sinds 23-12-2026
grotendeels met eigen beelden (zie "Eigen beelden"). Werknaam Mwenge, nog geen tribe, geen talents. In Multiplayer speel je hem in Survival en Co-op, voor iedereen, niet in het Duel (zie "In Survival en Co-op").

**Spelen: Test Lab, Mwenge** (`VUUR_LEVELS`, `menuVuur`): twaalf keer dezelfde baan (10, 11 en 12 hebben er een grote groep achteraan, 11 ook een tang van twee kanten, 12 twee proefstukken; Mwenge 13 heeft een eigen baan) met dezelfde vijanden, zodat alleen
de versie verschilt. Het levelveld `vuur: { spoor, rol, kit, fakkel, fontein, keuze, spuw, doorrol, een, ritme, stoot, punten, schouders, mega, vaart, duw, bash, ademgloed }` kiest de versie (`vsSoort`, `vsRolMag`, `vsKit`); wat verschilt staat op de kaart
en in de tips. De fakkelslag, de Blast, de backjump en het drinken zitten in alle dertien (in 8 tot en met 13 werken ze anders). Verander je de baan, doe het dan in 1 tot en met 12.

| level | `vuur` | wat verschilt |
| --- | --- | --- |
| Mwenge 1: Popping embers | `embers`, geen rol | sprint en F legt vlammetjes die vanzelf ploffen |
| Mwenge 2: Spill and light | `drank`, geen rol | drank die vertraagt, en die je zelf aansteekt |
| Mwenge 3: Contact trail | `contact`, geen rol | drank die vlam vat als een vijand erin stapt |
| Mwenge 4: Roll through fire | `contact`, rol | als 3, en door je eigen vuur rollen zet jezelf in vlam |
| Mwenge 5: Scorched ground | `contact`, rol, kit `ontwerp`, zware fakkel, fontein | de tweede kit: de backjump verkoolt de grond in plaats van een muur, na de rol erdoorheen is F een klap rondom, en C vast plus F is de fontein |
| Mwenge 6: Running strike | als 5, spoor `geen` | geen spoor meer: in de ren en de sprint slaat hij met de zware fakkel. De klap breekt het rennen af, net als bij de stokken: alleen de stap uit de slag telt, daarna rent hij verder (`vsVast`). In de sprint slaat F meteen; de Blast laadt hij dus zonder Shift. Bij Play en na R kies je wat de rol door vuur geeft (hieronder) |
| Mwenge 7: Through the flames | als 6, plus `spuw: 'raak'` en `doorrol: true` | de korte Blast (`VS.raak`) doet op elke afstand 1 schade en laat de vijand 0,8 s wankelen, en een rol die verkoolde grond raakt gaat er helemaal doorheen (`VS.doorrol`, `vsRolVer`) |
| Mwenge 8: One breath | kit `ontwerp`, zware fakkel, spoor `geen`, rol, `doorrol: true`, `een: true` | de fakkel is het wapen en er is een vuurlading in plaats van slokken (zie hieronder) |
| Mwenge 9: Tap and slam | als 8, plus `ritme: true` | een lichte tik en een zware klap, eerst inademen, en na de rol door vuur een gratis vuurblast (zie hieronder) |
| Mwenge 10: Tap and break | als 9, plus `punten: true`, zonder fontein | de basiskit als mace: twee vuurpunten, een tragere en hardere tik en klap, en de rol door vuur versterkt wat je daarna kiest (`notities/vuurspuwer-kit.md`) |
| Mwenge 11: Both shoulders | als 10, plus `schouders: true` | de schouderstoot als core: twee charges en drie upgrades die je bij Play en na opnieuw los aan- en uitzet (`VS.schouders`, `vsUp`: `notities/vuurspuwer-kit.md`) |
| Mwenge 12: Scorched earth | als 10, plus `mega: true, vaart: true, duw: true` | een backjump na de rol door vuur legt mega verkoolde grond, na een rake tik en klap gaat de volgende combo 20% sneller, en de schouderduw neemt iedereen binnen 2 Amir mee; elk bij Play en na opnieuw los aan of uit, standaard aan (`VS.mega`, `VS.vaart`, `VS.duw`, `vsMega`, `vsVaartAan`, `vsDuw`: `notities/vuurspuwer-kit.md`) |
| Mwenge 13: Strong shoulders | als 10, plus `bash: true, ademgloed: true` | drie schouderupgrades (Strong shoulders, Both shoulders, Momentum), elk los aan of uit en standaard aan, vuurblokjes die opgloeien bij het inademen, en een eigen baan met vier soorten gevechten (`VS.bash`, `vsBashUp`, `vsBashDuw`, `vsAdemDeel`: `notities/vuurspuwer-kit.md`) |
| Mwenge 17: Ruby torch | als 13, plus `basis: true, robijn: true`, en `brintaTwee: true` op het level | de robijnfakkel met Heating the Iron (`ROB`), drie kleuren vuur (1, 2, 3), schuiven, en Brinta als elite |

**Mwenge 8, een vuurlading** (`VS.een`, `vsEen`, `vsLading`, `vsVol`; idee van Tom, 23-12-2026): vuur is een moment, slaan het hoofdwerk.

- **De fakkel**: elke klap 1 schade (was 0,75). Slag 1 raakt alleen de voorste en duwt weinig (`duw`), zodat de doordraai hem nog raakt; die raakt iedereen voor
  hem en slaat ze weg. Ook uit de hurk is het de zware klap. Geen blok: dat is van de stokken.
- **De lading**: een, voor de Blast of de backjump. Vol in 10 s, en elke rake zwaai haalt er 1,5 s af (`vsLaadBij`, een keer per zwaai).
- **De Blast** gaat af zodra F 0,2 s vast is (`vsEenBlast`), zonder verder laden: 2 schade, 3 Amir, en hij raakt iedereen in de straal.
- **Drinken** (C, 0,8 s, staat vast) kan alleen met een volle lading en vult hem niet: het maakt het volgende vuur groot. De Blast wordt 3 schade en 4 Amir,
  de verkoolde grond 3,1 Amir lang en 6,5 s (was 2,3 en 4,5). Een treffer tijdens het drinken kost de slok, niet de lading.
- **In beeld**: de vlam op de fakkel (`vsVlamK`) is klein tijdens het laden, gewoon als het vuur klaar is en groot na een slok; een balk onder zijn levens
  (oranje klaar, lichtgeel na een slok) en de seconden in het vak op de balk onderin.
- Weg: slokken, het verschil tussen kort en vol spuwen, de fontein en de keuze aan het begin. De rol door het vuur geeft altijd de klap rondom.
- Alle getallen zijn een gok van Claude. Gemeten: een bandiet (3 levens) met alleen de fakkel kost zo'n 2,5 s.

**Mwenge 9, tik en klap** (`VS.ritme`, `vsRitme`; ideeën van Tom, 23-12-2026), bovenop Mwenge 8:

- **Slag 1, de tik**: 0,5 schade, raakt na 0,31 s, een vijand, duwt nauwelijks. **Slag 2, de klap**: 1,5 schade, raakt na 0,54 s, ver weg, en hooguit twee
  anderen krijgen 0,5 (`naast`). De klap staat na de tik nog 0,7 s klaar (`open`, `vsTikT`), ook als de tik miste: zo open je met de klap op wie aan komt rennen.
- De dubbele slag samen is 2, zodat een bandiet (3 levens) er niet in een combo aan gaat: vier slagen, gemeten 2,9 s (de stokken 3,4 s).
- **Klein spul** (`VS.eenKlap`, `vsRaak`, 24-12-2026): slangen (ook fosfor) en schorpioenen zijn dood aan een klap met de fakkel, ook aan de tik. De hyena niet.
- **De kooiman** (`vsRaak`, `vsKooiStop`, 24-12-2026). In zijn open moment werkt de fakkel als de speer en de stokken: de eerste treffer (tik of klap) kost hem
  zijn kooi, de volgende doodt hem, ook een tik. Is hij gedekt, dan gaat de schade door de kooi heen van zijn 3 levens af, en breekt de zware klap op de voorste
  zijn slag af zolang de kooi de grond nog niet raakt; daarna slaat hij 1 s niet (`VS.ritme.klap.kooi`). De tik breekt niets af. Vuur gaat altijd door de kooi heen
  en kost hem alleen levens (Mwenge 9: 2, na een slok 3; Mwenge 10: 1 klein, 2 groot). De kooi breekt in alle kits met een fakkel, het afbreken alleen in Mwenge 9, 10 en 11. Proef: `node tools/vuurkooi_test.js`.
  Sinds 25-12-2026 laat hij met de kit van Mwenge 13 in het vuur op de grond zijn hete kooi even los (`KOOI_HEET`, notities/kooiman-bang.md).
- **Hoogte** (`VS.bereikH`, `vsKlapHoogte`, 24-12-2026): de fakkel raakt tot 0,9 Amir hoger en 1 lager (klein spul en hyena's 0,6 lager), ongeveer als de
  stokken. Het was 0,6 beide kanten op, waardoor hij een bandiet een trede hoger miste. Wie op zijn eigen hoogte staat gaat voor (`vsKlapRang`). Beide gelden
  voor de zware fakkel in alle Mwenge-levels vanaf 5; het vuur en de schouderstoot hebben hun eigen hoogte.
- **Bereik** (25-12-2026): de tik 1,05 Amir, de klap 1,2 (`VS.ritme.klap.ver`), dus vanaf Mwenge 9 en in Survival en Co-op.
- **Reinier** (`VS.reinier`, `vsLijfX`, `vsReinierVoor`, 25-12-2026; oud en v2): de fakkel meet tot de rand van zijn lijf in plaats van zijn ankerpunt,
  want in zijn uithaal ligt daar bijna een Amir tussen. De stap van een slag houdt vlak voor hem op (eerst stapte Amir door hem heen), en omdat zijn uitval hem
  langs Amir draagt raakt de klap hem ook tot zo'n 1 Amir achter Amir (`achter`). Gemeten met een onkwetsbare Amir: tik en klap samen raak in 24 van de 24
  gevallen, eerst 3. Zijn snelle antwoord (`REI.gok`) kan de klap nog steeds onderbreken: dat is de gok. Proef: `node tools/vuurreinier_test.js`.
- **N'ondo en Reina** (`VS.elite`, `vsEliteMaat`, 28-12-2026): dezelfde rem op de stap en dezelfde rand van het lijf, maar geen `achter`. Tom zag de klap N'ondo raken zonder dat hij
  telde: Amir stapte door hem heen, en bij de treffer stond N'ondo achter zijn rug. Tijdens een echt gevecht waren 24 van de 51 klappen raak, nu 54 van de 54. Reina in haar
  stofwolk houdt de stap niet tegen, dat zou haar verraden. Proef: `node tools/vuurslag_elite_test.js`.
- **Geluid**: dezelfde opnames. De tik is een hogere, zachtere zwaai met een droge tik; de klap lager en harder, met een vuurstoot en een dreun van ruis (`vsKlank`).
  Klinkt dat te dun, dan een eigen dreun uit ElevenLabs.
- **Inademen** (`adem`, `vsLaadDeel`): F 0,6 s vast, langzaam lopend, de vlam groeit. Daarna spuwt hij bij het loslaten. Te vroeg los of geraakt: geen vuur, de
  lading blijft. In de sprint slaat F meteen, dus inademen gaat zonder Shift.
- **Na de rol door vuur** geen klap rondom maar een gratis Blast (2 schade, kost geen lading), 2,5 s lang. F in de rol: hij spuwt zodra hij staat. Hij staat dan
  achter de vijanden, dus met het andere pijltje spuwt hij achteruit; draaien kan tot het vuur eruit komt.
- **Drinken** (`drinkKoel`, `vsDrinkKoel`, 24-12-2026) staat los van de vuurlading: het kan ook als het vuur nog laadt, en alleen na een slok kan het 12 s niet.
  De tijd gaat in als de slok binnen is; een treffer tijdens het drinken kost dus geen afkoeling. De slok blijft bewaard tot het volgende vuur. Op de balk
  onderin heeft het vuur een eigen vak (`vuurlading`, F) en is C alleen het drinken. In Mwenge 8 kan drinken nog steeds alleen met een volle lading.
- **De fontein** (`fontein: true`, 24-12-2026, een proef): eerst drinken, en met het vuur klaar C vast en F. Kost de slok en het vuur samen, en doet 2 schade
  (`fonteinSchade`; in de kit met slokken 1). Bereik en tijden zijn die van `VS.fontein`. Een treffer tijdens de slok breekt hem af en kost niets.
  Tom: hij mag er binnenkort weer uit.
- **De schouderstoot** (`stoot: true`, `VS.ritme.stoot`, `vsStoot...`, 24-12-2026, een tijdelijke proef): omlaag, een kant op en F. Uit de hurk een lage sprong
  opzij met de rug naar de camera. Geen schade: de dichtstbijzijnde vijand en wie daar in een rij vlak achter staat (`rij`) vliegen terug en zijn 2 s gestund.
  Eigen afkoeling van 8 s (vak `vuurstoot` op de balk), ook als hij mist; in die tijd is omlaag plus F de gewone klap. In de sprong raakt niets hem, in de aanloop wel.
  Hij raakt zodra de voorste binnen `ver` komt (`vsStootRij`), dus eerder als die op hem af rent. Per soort: de bandiet zoals bij de stun van de stokken, de
  schildbandiet rekt zijn flinch, de kruisboog en de zweep via `shoveRust`, de rest valt bijna stil (`vsStunK`). Reinier en de andere bazen doen niet mee; bij Torch en Mwenge 13 sinds 28-12-2026 wel, met een gewone treffer (notities/vuurspuwer-kit.md).
  Tom merkte op dat zijn pols eerder raakt dan zijn schouder: een houding met de arm tegen zijn borst is nog te maken.

**Waarom Mwenge 7** (gemeten in de kit van 5 en 6, 23-12-2026): de korte Blast deed tot 1,2 Amir maar 0,375 schade voor een slok (zijn eigen stap zet hem
in de zone met halve schade), minder dan de gratis fakkel (0,75). En de terugsprong brengt hem 1,5 Amir naar achteren, de rol 1,7 naar voren: hij kwam weer op
zijn beginplek uit, op de rand van zijn vuur. In 7 gaat de rol zo'n 4,5 Amir, tot 0,6 voorbij het vuur, even lang als een gewone rol, onkwetsbaar tot 0,8 s.
Hij kan zo langs wie in het vuur staat. Buiten het vuur is de rol gewoon. Nog niet gebouwd: een hardere klap na de rol die in brand zet, en een slok terug bij een
kill met vuur. In de sandbox zitten de twee wijzigingen niet.

De proef voor de levels: `node tools/vuurlevels_test.js [map]`. Los aanzetten kan ook: Sandbox, tabblad Speer en spullen, de knop **Vuurspuwer** naast die van de stokken (`sbVuur`). De stokken gaan vanzelf mee aan
en uit: wat nog geen eigen beelden heeft, speelt hij met de stokken (de fakkel is dan de voorste stok). Code: de kop "de vuurspuwer", alles onder `VS`
en `vs...`. Proefrit: `node tools/vuurspuwer_test.js [map]`.

## In Survival en Co-op (`mpVuur`, 24-12-2026)

Je kiest hem in de lobby als wapen **Torch**, naast Spear en Sticks (`#mpwpvuur`), alleen of met anderen. Hij begon als Mwenge 13, en is sinds 26-12-2026 **de basis** voor alles buiten
de testlevels (regel 22): `mpWapenLevel` zet `VUUR_BASIS` in de kopie van de map, in Survival, The Clay City, The Ember Road en de Co-op episodes, solo en samen. Verander zijn kit daar, niet in
`VUUR_13`. De getallen (`VS`) deelt hij met Mwenge. In Campaign draagt hij je gekozen outfit (`kleiCoopStart`). Proef: `node tools/vuurbasis_test.js`.

- **Waar hij mag** (`mpVuurMag`): iedereen, in Survival (alle maps) en de Co-op episodes, solo en online. In het Duel val je terug op je gewone wapen. De keuze staat
  apart op het apparaat (`amir.mpvuur`), `amir.mpwapen` verandert niet. `mpVuurPas` kijkt het bij elke wijziging in de lobby na.
- **Hoe**: `pvp.wapen` blijft `'stok'` (hij speelt op de stokken) met `pvp.vuur` erbij. Vraagt iets of iemand een stokspeler is, gebruik dan `mpStokVechter(p)`;
  of speler p de fakkel heeft zegt `mpVuurVan(p)`, of iemand hem heeft `mpVuurIemand()`.
- **Eigen outfits** (zie "Outfits"), geen huidtint of Wardrobe; het voorbeeld naast de lobby is de set `rust` (`mpVuurTeken`),
  sinds 27-12-2026 precies even groot en op dezelfde hoogte als de andere twee (`MP_VUUR_PLEK`), met de Rosa Jihad Bomber erboven als die aan staat.
- **Winkel**: niets met `speer` of `stok` (`mpcWinkelVoorMij`), dus ook geen Silver Pride of Bennu. Wel wat `vuur: true` heeft, en dat ziet alleen hij: Heavy Iron Torch (`vsZwaar`) of Ilúvatar torch (`ILUVATAR`), Shoulder slam met drie
  upgrades (het bordje Torch, zie "Mwenge 13 live" in `notities/vuurspuwer-kit.md`; het plaatje `items/winkel/stoot.png` uit `tools/stoot_icoon.js`) en de Impundulu Seed (tab Team, zie `notities/multiplayer.md`). Kovu's bijl valt niet uit een kist. Geen grondklap.
- **Ketemba Clay en Oil of Mirrors** verdubbelen zijn schade (`vsRaak`), en aanvallen breekt de onzichtbaarheid.
- **Tonnen** breken op de fakkel, een treffer per zwaai (`vsKlapStap`), niet op het vuur. Een vermomde spion raakt hij niet, ook niet met de schouderstoot (`vsVijanden`).
- **Highscores**: een potje met Torch telt gewoon mee, solo en samen (Tom, 31-12-2026). Solo staat er "(Torch)" achter de naam (`HS_WAPEN`, `hsNaam`), zodra het Apps Script het wapen bewaart. In de testlog heet zijn wapen `fakkel`, in `wapens` `mwenge`.
- Proef: `node tools/vuurcity_test.js [map] [kaart] [deel]` (deel: `kit`, `soorten`, `hoogte`, `stoot`, `winkel`, `trap` (altijd op Ishmul, `node tools/vuurcity_test.js '' ishmul trap`), `rondes`; hooguit twee tegelijk, vier past niet in het geheugen).

### Samen met anderen (Co-op online)

De regel van Co-op blijft: de host beslist wat er met een vijand gebeurt, ieder speelt zijn eigen Amir.

- **De lobby**: het bericht `wapen` heeft `vu: 1` (`mpWapenBericht`), bij de ontvanger `pvp.vuurVan`. Het gaat overal mee waar het wapen meegaat, ook bij
  terugkomen na een refresh. Op het teamkaartje staat Torch met zijn eigen beeld (`mpVuurTeken`), linksboven zijn kop (`mpTkPortret`).
- **Treffers**: klap, spuw, terugsprong en stoot lopen alle door `vsTref(k, o, q)`. Bij de host doet die het meteen. Bij een gast stuurt hij
  `mh` met `f: 'vuur'` en `q` (`vsMeld`), en doet de host hetzelfde met de stand van die gast (`vsVanGast`, uit `mpcTrefferVanGast`). Bouw je een
  nieuwe aanval, laat hem dan ook door `vsTref` gaan, anders doet hij bij een gast niets. De stoot stuurt ook `du` (hoe lang verdoofd), `nx` (waar hij hoort te landen) en `ch` (hij heeft charges).
- **Verkoolde grond**: `vk`, bij iedereen dezelfde plekken (`vsKoolVan`), met `vuur.van` voor van wie hij is (leeg: van mij). Alleen de host laat hem
  branden en vertragen; een kill door branden is van wie het vuur legde (`vsNamens`). Alleen door je eigen vuur rollen versterkt je.
- **Zonder zelf een fakkel** loopt het gedeelde deel (grond, branden, stuns, vlammen) in `vsMeeStap`; `vsMee()` zegt of er vuur in het potje kan zijn.
- **Zijn beeld**: de stand (`pvpVang`) stuurt `vuur|set|beeld` en de vlam (`vv`, uit `vaZend`); de ander tekent zijn eigen beelden in zijn outfit
  (`vaVan`, `vaDoek(set, f, outfit)`, `vaVlamVan`). De outfits van het team en hun schaduwen worden achter het laadscherm gebakken (`vaAnderWarm`).
- **Zijn spuw**: `vs` in de stand is waar de straal uitkomt; `vsAnderStap` tekent hem uit zijn fakkel en speelt de geluiden op afstand. `vp` is
  de plof van een rake klap of stoot, `vbr` de vlammen na een versterkte stoot, `vbw` een projectiel dat een gast verbrandde.
- Proef: `node tools/mptest.js --vuur gast --spelers 2` (ook `host` of `host,gast`; `--deel vuur`, `kit`, `winkel` of `soorten`, een tegelijk; `--terug` voor een refresh).

## Laatste stand van het ontwerp (gesprek van 22-12-2026, 's avonds)

Tom heeft de kit doorgesproken. **Dezelfde avond is hij als tweede kit in de sandbox gebouwd**, naast de proef, zodat Tom ze
kan vergelijken (zie "Vijf kits" hieronder). Hij heeft nog niet gekozen. Waar de twee botsen, is dit de nieuwere richting.

### Vijf kits in de sandbox

Zet **Vuurspuwer** aan en druk op **Vuurkit** (`sbvuurkit`, `sbVuurKit`): `proef` is de eerste kit, `ontwerp` de tweede, `Mwenge 11`
het veld `vuur` van dat level (`vsVeld()`, `sbVuurKitZet`), met de knoppen Momentum, Bowling en Harden (`sbVuurUp`), en `Mwenge 12` (`scorched`) het veld van
dat level, met de knoppen Mega, Momentum 12 en Duw (`sbVuur12`, standaard aan), en `Mwenge 13` (`bash`) met Sterk, Beide en Momentum 13 (`sbVuur13`, ook standaard aan). De knop
zet ook de twee losse knoppen, die daarna apart om mogen: **Fakkel** (`sbvuurfakkel`: snel of zwaar) en **Fontein**
(`sbvuurfontein`). Het spoor en de Blast zijn in beide kits gelijk. Proefrit: `node tools/vuurkit_test.js [map]`.

- **Verkoolde grond** (`VS.kool`, `vsKoolZet`, `vsKoolStap`, `vsKoolTeken`): de backjump (in de lucht F) legt 0,1 tot 2,3 Amir voor
  hem een strook die 4,5 s blijft. Wie erin loopt heeft 50% van zijn tempo en brandt. Van hoger landt hij verder weg (zie "Waar het vuur landt"). Hij stopt bij een ravijn, een muur of een hoge trede; op een trap van opstapjes loopt hij door (zie "Het vuur op een trap"). De
  spuw zelf doet dan weinig schade en duwt nauwelijks, zodat vijanden erin blijven lopen.
- **De versterkte klap** (`VS.klap.sterk`): na een rol door vuur of verkoolde grond staat hij 2,5 s klaar (`VS.geladen`), en F is een
  zwaai rondom (1,5 Amir naar beide kanten, 1,5 schade, brand). Zonder het sneller lopen en de vlammen achter hem uit de proef.
- **Of een slok** (Mwenge 6, `vuur.keuze`, `vsRolKeuze`, `duoKeuze.vuurRol`): in plaats van die klap komt er een slok bij (`VS.rolSlok`, een keer per
  rol), en wie F al in de rol vasthoudt laadt de Blast zodra hij staat (`vsRolWil`). Tom denkt dat doorrollen en dan spuwen leuker is; hij kiest nog.
- **De zware fakkel** (`VS.klap.zwaar`): raakt na 0,48 s en is klaar na 0,95 s (`traag` 1,4: de klap en zijn beelden lopen 1,4 keer trager dan de tijden in `VS` en vuur.json; daarvoor 0,34 en 0,68 s, wat Tom te veel op de stokslagen vond lijken), 0,75 schade, geen brand. De vijand komt op zo'n 1,5 tot 2 Amir terecht en
  wankelt 1 s. Een tik tijdens de klap zet de volgende klaar.
  Hij draait mee met het pijltje, ook voor de tweede slag, tot halverwege de aanloop (`VS.draai`, `vsKlapDraai`, `vsKant`), net als met de stokken. Beide klappen lopen via `vsKlapStart` en `vsKlapStap`, buiten de
  slagen van de stokken om, en gaan door de dekking van een bandiet.
- **De fontein** (`VS.fontein`, `vsFonteinStap`, `vsRegenStap`): C vasthouden tot de mond vol is, dan F erbij. 0,55 s kwetsbaar met de
  kalebas omhoog (een treffer breekt hem af, de drank blijft), dan een zuil omhoog die tussen 0,9 en 2,7 Amir aan beide kanten
  neerkomt, 1 schade en brand. Kost alle 5 slokken.
- **Drinken** (`VS.bij`): altijd vanzelf een slok per 12 s, en na 2 s niets doen een per 3 s, ook met een vijand dichtbij (23-12-2026 gehalveerd in tempo, op verzoek van Tom).
- Alle getallen zijn een eerste gok van Claude, om op gevoel bij te stellen.

**De rol van de kit:** tussen de speer (werpen) en de stokken in. Hij moet vooral vet voelen, met een eigen ritme zoals de twee
snelle slagen en de grondklap van de stokken, en de worp en Full Circle van de speer.

**De kern (idee van Tom):**

1. **Wegspringen en verkolen.** Hij springt naar achteren en spuwt op de grond, naar wie achter hem aan rent. De aarde
   verkoolt: wie erdoorheen loopt is trager en krijgt schade.
2. **Terugrollen door je eigen vuur** (of over de verkoolde grond). Dat laadt hem op. Van de losse ideeën koos Tom dit als
   het lekkerste.
3. **Een versterkte klap.** De eerstvolgende aanval na die rol is een keer extra sterk, mogelijk een zwaai van 360 graden om
   hem heen. Dat mag naast Full Circle bestaan: die verdien je met een blind strike of een lastig moment, deze door de rol.

**De knoppen:** F tikken is de fakkelslag, F kort vasthouden een gewone vuurspuw, F langer vasthouden een grotere walm.

**Drinken:** de drank vult altijd langzaam vanzelf bij, sneller als je even niets doet, en je kunt ook actief drinken om snel
bij te vullen.

### Het vuur op een trap (`vsTrapH`, `vsTredeRand`, `vsKoolVak`, `vsKoolBij`, 25-12-2026)

Tom: op de opstapjes van Ishmul viel het vuur van de backjump maar op een trede. `vsKoolZet` vergeleek elke plek met de hoogte waar
Amir stond en stopte bij meer dan 30 verschil, en wat wel op de trede ernaast viel hing op de oude hoogte. Nu:

- **De rol op een trap** komt 0,6 tot 1 Amir minder ver dan `vsRolVer` zegt: hij is sneller dan `OPSTAP.v` een trede op glijdt, en `blockByPlatforms` houdt hem dan even
  tegen. Dat geldt voor elke rol, ook zonder vuur. De versterking krijgt hij wel. Gemeten op 25-12-2026, niet veranderd.
- **Leggen**: `vsTrapH` loopt de vloer na in stapjes van 8 px en volgt elk opstapje (`OPSTAP`, op en af). `null` bij een ravijn, muur of hoge trede:
  daar houdt het vuur op, zoals altijd. De strook is dus op een trap even lang als op de vlakke grond. Elke plek (`vsKool`) heeft de `h` van zijn
  eigen trede. Past er op een groot scherm een hele trede tussen twee plekken, dan krijgt die er zelf een.
- **Tekenen**: per twee plekken een strook vlammen. `tl` en `tr` zijn de randen van zijn trede (`vsKoolRand`), en daar stoppen de vlammen (`vsKoolStrook`, een strook per trede), de
  verkoolde plek en de barsten van mega (`vsKoolVak`). Een oneffenheid tot `VS.kool.glooi` (6 px) telt als een trede.
- **Wie het zoekt** (`vsKoolBij`): de rol erdoorheen (`vsRolVer`), de schouderstoot (`vsBashDuw`) en het opruimen door mega (`vsKoolRuim`) lopen dezelfde
  trap na, anders telde vuur twee treden verder niet mee. Schade, tempo en de hete kooi gaan per plek en hadden niets nodig.
- **Co-op**: in het bericht `vk` krijgt een plek op een andere trede zijn eigen hoogte als derde getal; de ontvanger zoekt zelf de randen.
- De vuurmuur van de oudste kit (`vsMuren`) volgt geen trap: die staat op een plek.

### Waar het vuur landt (`VS.land`, `vsLand`, `vsVloer`, 25-12-2026)

Tom: van een hoogte landde het vuur raar, en op de stenen brug van Ishmul lag het eronder. Hij koos dit voorstel aan de hand van gifjes. Nu:

- **Van hoger verder** (`vsLand`): tot 0,8 Amir boven de vloer blijft de strook waar hij lag, daarboven schuift hij 0,4 Amir per Amir hoogte op, hooguit 0,8.
  Even lang, dus niet sterker. Je moet van hoog wel verder terugrollen om erdoorheen te gaan.
- **Vanaf de inslag**: de straal raakt de grond 1,1 Amir voor hem (plus het opschuiven; eerder altijd 1,6). Daar begint het vuur na 0,07 s, van hoog hooguit
  0,15 s later, en het loopt van hem af sneller dan naar hem toe (`vsKoolWacht`: de begintijd `t` van elke plek is negatief). De vlammen zijn daar
  het hoogst (`top`, `vsKoolHoog`). Zolang `t` negatief is doet een plek niets.
- **De vloer** (`vsVloer`): die van `vloerBij`, plus wat alleen Amir draagt (`platsNear`): het dek van de stenen boogbrug (`BOOG`). Eerst lag het vuur daar op de grond eronder. Op zo'n blok stopt het aan de rand. Wat beweegt of smaller is dan 1,2 Amir
  (`plat`) telt niet mee, anders bleef er op een kist bijna geen vuur over.
- **Voorlangs** (`VS_DOOR`, `stadAlleenDak`, 26-12-2026): het rieten dak, de doek en de tafel van een kraam, een luifel,
  een put, een fontein (sinds 29-12-2026), een opstapje (`opblok`), een dierenkooi en de kar, de treden en de kap van de muur in The Raid vangen het vuur nooit op, ook niet als Amir erop staat. Het gaat ervoorlangs en ligt op de straat. Het dak van een huis en de brug van de Dye Yard zijn wel een vloer.
- **Op een galerij of balkon blijft het liggen** (Tom, later op 26-12-2026): staat Amir op een galerij of het balkon van een trap, dan ligt het vuur op de planken en stopt het aan de rand. Springt hij op de straat, ernaast of eronder, dan ligt het op de straat.
  Een balkon is met 0,72 Amir smaller dan `plat` en dan de strook: het telt toch mee, en `vsBalkon` schuift het vuur terug, zodat het van rand tot rand ligt
  en de straal op het balkon wijst. Het dak ernaast ligt hoger, dus daar loopt het niet op door.
- **Op de boogbrug** tekenen de vlammen 24 hoger (`vsKoolBoog`), want de zijmuur staat voor zijn voeten en verborg ze.
- **Co-op**: `vk` stuurt ook de inslag (`r`), de kant (`k`) en het wachten (`w`) mee; zonder `r` begint het zoals vroeger, van de eerste plek af.
- **Proef**: deel `trap` van `tools/vuurcity_test.js` (laag, hoog en op de brug) en `tools/vuurdak_test.js` (kramen, luifels, de galerij en de fontein).

### Verschil met de proef

| onderdeel | kit "proef" | kit "ontwerp" |
| --- | --- | --- |
| de backjump (in de lucht F) | een vuurmuur waar vijanden niet over komen | verkoolde grond die vertraagt en pijn doet |
| na de rol door vuur | 2 s sneller, en F is een volle Blast | een versterkte klap, rondom |
| de fakkelslag | de slag van de stokken (een halve) | traag en zwaar, los te wisselen (zie "Nog open") |
| vanzelf bijvullen | pas na 3 s zonder vuur en zonder vijand dichtbij | altijd langzaam, sneller als je niets doet |

### Naam en verhaal

- **Werknaam: Mwenge** (Swahili: brandende fakkel), van Tom voorlopig akkoord. Net als Mkuki (speer) genoemd naar het wapen, en
  hij roept de vraag op wie de fakkel heeft aangestoken. Het woord zit ook in Mwenge wa Uhuru, de vrijheidsfakkel van Tanzania,
  een nationaal symbool: geen grappen mee maken.
- **Afgevallen: Mwali.** Dat is een jong meisje (vlam is mwale) en de naam van een god in Zimbabwe die mensen nog vereren.
- **Het pratende vuur** (idee van Tom): een vuur zonder identiteit, dat tegen je praat maar niet zegt wie of wat het is.
  Zie "Het pantheon" in `notities/lore.md`.

### Ideeën buiten het vechten, en specialisaties (Tom, nog niet uitgewerkt)

- **Zwaaien met de fakkel:** een dier wacht dan soms even of kijkt even terug. Kan per dier anders zijn (voorstel van
  Claude: een hyena deinst terug, een leeuw wacht even en komt dan toch).
- **Licht:** de fakkel verlicht een donkere plek, zoals een bandietenhol.
- **Specialisaties als talent**, op enig moment voor elke stijl. Bij de vuurspuwer bijvoorbeeld intimidatie (het zwaaien hierboven);
  bij de speer meer rondom vechten (Full Circle) of juist meer werpen. Voor de speer staat een verwant idee in
  `notities/kit-ideeen.md` ("Een richting kiezen in de tribe-boom").

### Fakkels en kalebassen: voorstellen (22-12-2026, Tom kiest nog)

Overzicht: `design/vuurspuwer/voorbeelden/overzicht.png` (uit schermopnames; de gekozen originelen nog te downloaden naar `bron/`).
De drie lagen (begin, verbeterd, legendarisch) zijn een aanname van Claude: Tom vroeg "drie voorstellen per laag". Alle fakkels zijn
zonder vlam: die tekent de engine. Als stijlvoorbeeld gingen mee: Amir met de stokken, de drie bestaande kalebassen
en het Grok-ontwerp van vuur-Amir (donkere sjaal, okeren broek), Grok-beeld 73ca4653-4335-478c-9eed-ad7d7ea71d9f.

| vel | wat | Grok-ID |
| --- | --- | --- |
| A, laag 1 | A1 dorre tak met gras, A2 stok met oliedoek, A3 riet met hars | 5b7d7614-f535-42ea-801d-f1e36d63d25e |
| B, laag 2 | B1 ijzeren korf, B2 rode kleikom, B3 leer met koper | 49b8953e-1b03-4af6-a9e9-04f10a4a7529 |
| C, laag 3 | C1 ebben vuurkom, C2 hoorns met glas, C3 lavasteen met schelpen | 57e33859-3b60-48c4-a356-45fb98d10dea |
| D, kalebassen | D1 dubbele kalebas, D2 ronde met net, D3 hoornvorm | c80dd515-d4d5-4bf9-a9b2-48c1b19ef813 |

**Idee van Tom voor later:** een upgrade van de kalebas verhoogt de hoeveelheid en het herstel. Los daarvan kan een kalebas een
andere vloeistof meebrengen, als variatie.

### Nog open (Tom kiest)

- **De fakkelslag:** het vuur is het echte wapen, de fakkel is de zwakkere. Tom twijfelt tussen snel met de kracht van een
  stok, en traag maar zwaar, als een mace. Voorstel van Claude: traag, met een terugslag die de vijand op middenafstand
  (of terug in het vuur) zet.
- **De fontein als grote klapper** (voorstel van Claude, Tom: "geen slecht idee"): een grote slok, kalebas omhoog, even
  kwetsbaar, dan een vlammenzuil recht omhoog die als een ring om hem heen neerkomt, naar beide kanten, op middenafstand.
  Vlak bij hem blijft het veilig. Te proberen met de knop Fontein.
- **Voorstellen van Claude waar Tom nog niet op antwoordde:** de rol door vuur vult ook wat drank bij, en de versterkte zwaai
  laat een ring van vuur op de grond achter.
- **Het spoor** (sprint en F: contact, drank of embers) is in dit gesprek niet gekozen en blijft zoals het is.

### Voor later, en afgevallen

- **Later, als legendarisch wapen:** violet vuur (blauw viel af op 24-12-2026: dat is Avatar), zie `notities/vuurspuwer-kit.md`.
- **Later, als upgrade:** een brandende vijand die in paniek rondrent en anderen aansteekt. Niet in de basis: Tom vindt het te
  gewoon, veel games doen het al.
- **Afgevallen:** de hittemeter (slaan op ritme vult een meter).

### Zo zou een gevecht lopen (voorbeeld, geen vaste volgorde)

Vier bandieten komen aan. Een paar korte spuwen. Ze zijn bijna bij hem: wegspringen en de grond verkolen. Ze lopen erin en
worden traag. Terugrollen door het vuur, een versterkte klap. Een slok nemen, en met de grote walm afmaken.

### Animaties die hieruit volgen

Tom wil nu animaties laten maken. Het vuur zelf tekent de engine, dus de frames hebben alleen de fakkel, de kalebas en het lijf nodig.

- **Vast genoeg om te maken:** staan en rennen met fakkel en kalebas, de vuurspuw (kort, en een langere houding voor de
  walm), wegspringen en omlaag spuwen, drinken uit de kalebas.
- **Eerst kiezen:** de fakkelslag (snel of zwaar), de versterkte klap (gewoon of 360 graden) en de fontein.

## Eigen beelden (`VA`, 23-12-2026)

Vuur-Amir heeft een eigen lijf (zwarte schuine doek, okeren broek) in `karakters/amir/vuur/`. Lijf, fakkel, vlam en kalebas zijn
losse lagen; de vlam op de fakkel is een lus uit Grok (`vfVlam`, zie De vlammen hieronder). De beelden laden pas bij een level met `vuur` of de sandboxknop (`vaLaad`).

| set | wat | tijd in het spel |
| --- | --- | --- |
| `vecht` | de vechthouding: in en na een gevecht | lus van 1,5 s |
| `flex` | de flex op Y, zie "De flex" hieronder | 4,7 s, vuur op 2,03 s |
| `rust` | ontspannen staan: 2,5 s zonder gevecht en zonder vijand binnen 5 Amir (`VA.kalm`, `VA.dreig`, `vaKalmStap`); drie beelden van `buk` zitten ertussen | lus van 2,8 s |
| `buk`, `laag`, `sluip` | omlaag en weer op, laag stil, sluipen | volgt `duckT`; laag 2 s, sluipen 12 beelden per seconde |
| `ren` | de ren: zijn eigen lus, met de fakkel achter zich | 0,5 s per lus in de sprint, bij lopen maal 0,72 (`VA.ren`) |
| `renslag` | een kortere slag in de ren; **niet in gebruik** sinds 23-12-2026: in de ren slaat hij met `slag1` en `slag2`, net als staand | |
| `bid` | bidden voor een teamgenoot: de fakkel met twee handen recht voor zijn gezicht, een adem lang stil, en weer zakken (`tools/vuuramir/bid.py`; de weg omhoog is het zakken achterstevoren) | vast tot 2,08 s (`ZHR.vast`), duur 2,4 s |
| `stoot` | de schouderstoot uit de hurk: borst naar de camera, sprong met de rug naar de camera, landen en doorstappen (`tools/vuuramir/stoot.py`) | raakt op 0,46 s, vrij vanaf 1,0 s |
| `fontein` | hoofd achterover, na de slok | zolang de zuil duurt |
| `neer` | doodgaan: de fakkel valt, dooft (`u` in vuur.json) en hij glijdt neer | 2,3 s, via `NEER.sets.vuur` |
| `laden`, `spuw`, `spuwvol` | fakkel omhoog en inademen, de korte en de volle Blast | volgt `VS.blast` |
| `slok`, `slokneer` | drinken, en de kalebas weer weg | drinkt vanaf 0,25 s, in totaal 2 s |
| `lucht`, `val`, `land` | de terugsprong met vuur | volgt de vlucht |
| `slag1` | de fakkelslag met een doorstap | raakt op 0,34 s (de zware fakkel: maal `traag`) |
| `slag2` | de doordraai: een tweede F na de treffer van slag 1 (`vaVolg`), ook als hij na de slag alweer rent, tot 0,3 s erna (`vaNaRen`) | raakt op 0,34 s |
| `flinch` | ineenkrimpen als hij geraakt wordt (`notities/flinch.md`) | 0,74 s, het krimpen binnen `hurt` |
| `sprong` | de gewone sprong, dezelfde zeven houdingen als de andere Amirs | volgt `jumpFrame` |

- **De tijden** staan in `RECEPT` in `tools/vuuramir/bak.py`: beelden zijn weggelaten zodat de treffer op het raakmoment van het spel valt.
  Schade en raakmomenten zijn niet veranderd, op een na: bij de snelle fakkel duurt de aanloop van de tweede klap langer (`VA.voor`), zodat de draai erin past.
- **De stap** zit in de beelden (`r` in vuur.json); `vaStap` schuift de wereld mee, zodat zijn voeten blijven staan. Niet door een vijand heen (`stokVijandVoor`: alleen wie op een hoogte staat die de slag haalt, `VS.bereikH`; ook voor de stokken), geen ravijn in.
- **De maat**: toolpixel x 0,62, hoofd 50 breed, net als de gewone Amir. Doek 440 x 360, anker x 224, grond y 350.
- **Een andere fakkel of kalebas**: een andere map in `VA.items`, met dezelfde namen en grepen.
- **Overgetrokken beelden**: sprong, bukken, laag, sluipen en de val zijn per beeld over de bestaande beelden van Amir getrokken (Grok, met het
  origineel als enige invoer), op dezelfde plek, maat en klok. Daardoor bewegen ze gelijk aan Mkuki en de stokken. Verander je daar een klok, dan gaat hij mee.
  De overgetrokken ren viel bij Tom af; de bron (`r01` tot `r12`) staat nog in `bron/overtrek/`.
- **De rol** heeft 29 beelden en duurt even lang als de gewone rol, het spel verplaatst hem (`ROL.afstand`).
- **Scherp uit de originelen** (27-12-2026): vijftien sets (vecht, laden, spuw, spuwvol, slok, slokneer, lucht, val, land, slag1, slag2, ren, rol, stoot,
  flinch) komen sinds die dag uit de originele Grok-video's in `bron/clips/` in plaats van uit schermafdrukken: `tools/vuuramir/scherp.py`. Het vervangt
  alleen de beeldpunten; het vakje in het vel, de tijden en de plek van fakkel en kalebas (vuur.json) zijn niet veranderd. De rusthouding, laag zitten, sluipen,
  sprong, bukken en de fontein komen op dezelfde manier uit hun grote beelden in `bron/overtrek/` (de sjaal en drie tussenbeelden van bukken bleven zoals ze waren). Niet
  opnieuw gebakken: `neer`, `flex` en `renslag`.
  Na `bak.py` op een van deze sets ook `scherp.py` draaien, anders is hij weer zacht. Het schrijft ook `bron/gids/<set>.png`, waar `zones.py` de kledingstukken uit haalt.
- **De vuist om de steel** (29-12-2026, keuze van Tom): in `rust`, het begin van `buk`, `sprong` en `fontein`, en in `flex` waar de fakkel voor hem is, komt de hand uit de vechthouding
  (`tools/vuuramir/vuist.py`), met de vingers en de duim voor de steel. Die beelden hebben `o: 1` in vuur.json: `vaDoek` tekent het eind onder zijn vuist achter zijn lijf en de rest ervoor.
  De broekrand eronder is bijgetekend, want daar zat een hap uit. Na `bak.py`, `scherp.py`, `flex.py` of `zones.py` op een van die sets ook dit script draaien, en nooit twee keer op zijn eigen uitvoer.
- **Een set erbij**: recept in `bak.py`, draaien op de bronmap, klaar. Het spel gebruikt hem zodra hij in vuur.json staat (`vuurKan`).
- **Geleend**: de versterkte klap gebruikt de doordraai (`slag2`). Geraakt worden: de flinch (set `flinch`, zie `notities/flinch.md`).
  Gebukt F is voor hem de staande slag 1 (niet onder een laag dak), en drinken doet hij stilstaand.
- **Het amulet op zijn borst**: een plek per beeld uit `tools/vuuramir/amulet.py`, bijstellen met `AMU_VUUR`; zie `notities/amulet-dragen.md`. Na `bak.py` ook dat script draaien.
- Bekijken: `node tools/vuuramir/kijk.js <map> [actie ...] [--rechts] [--film]`.

## De flex, en de fakkel aan en uit (`vaFlex`, `vaVuur`, 26-12-2026)

De fakkel is standaard **uit**: geen vlam, geen geknetter, een koude grijze kop. In een gevecht (dezelfde maat als de vechthouding:
aanvallen, geraakt worden, of een vijand binnen 5 Amir) laait hij vanzelf op, en na 12 s zonder gevecht (`VA.doof`) dooft hij weer. Alleen beeld en geluid:
schade, vuurlading en bereik zijn niet veranderd. In de lobby brandt hij altijd, en Mwenge 1 tot 8 (`vuur.vlam: 'oud'`) houden hun vlam ook altijd aan.

- **De flex** (Y, dan 1): fakkel omhoog langs zijn hoofd, een losse zwaai omlaag, en achter zijn lijf vat hij vlam (`raak`, 2,03 s). Daarna kijkt hij nog even
  met een grijns en komt hij terug in de rusthouding; samen 4,7 s. Brandt de fakkel al, dan dooft hij eerst. Alleen stilstaand op de grond (`vaFlexMag`);
  lopen, slaan, bukken, springen, drinken of een treffer breekt hem af, met het geluid.
- **Het aansteken** (`vaSteekAan`): de vlam schiet op tot anderhalf keer (`vaVuurMaat`), met de ster en vonken van een treffer achter hem en een gloed (`vaFlitsTeken`).
  In een gevecht alleen een kleine gloed en een zachte ruis.
- **Een koude kop** (`vaFakkelItem`): het plaatje van de fakkel met een asgrijze kop, ook van de zware en de witte. In de stand van een teamgenoot is dat een `u`
  achter het beeld (`vuur|rust|3|u`). Zulke beelden bewaren alleen het vakje rond de kop (`c._kop`), de rest delen ze met het beeld met vuur: 15 MB erbij in plaats van 31.
- **In Co-op** zien de anderen hem flexen en doven; het aansteken komt als `vp` met `fx`.
- **De bron**: `karakters/amir/vuur/bron/flex/` (al op spelmaat, met de knipscripts in `maak/`), gebakken met `tools/vuuramir/flex.py`, daarna `zones.py flex` en `amulet.py`.
  Grok: startbeeld 2441038d-68f1-4da8-9973-936e3ded097d, de slag 22252ffd-7506-4b13-901d-482d887cfc84, de eindhouding 1e9c22f7-c86b-4c55-b1a4-cf0c00bca589, de grijns
  21da1a2a-0992-4d91-ac7d-c0a067840642. De terugweg is de slag achterstevoren. Geluid `sounds/vuur/flex.mp3`: de fakkelzwaai en het lange vuur uit deze map, gemengd.
- **Bekend**: met de levensbalk aan valt zijn geheven vuist deels achter de balk.
- Proef: `node tools/vuurflex_test.js [map]`, en in Co-op `node tools/mptest.js --cb --vuur gast --spelers 2 --deel flex`.
  Die laatste is nog niet rond: twee vensters pasten op 26-12-2026 niet in het geheugen van de testmachine (ook niet met main). De stand die een teamgenoot leest zit in de eerste proef.

## De vlammen (`VF`, 23-12-2026)

Het vuur zelf is getekend: drie clips uit Grok, in vellen in `karakters/amir/vuur/vlammen/`. Alleen het beeld: schade, bereik en
tijden staan in `VS` en zijn er niet voor veranderd.

| vel | wat | waar |
| --- | --- | --- |
| `vlam.webp` | de vlam op de fakkel, lus van 23 beelden | `vaVlamTeken`: `vlVlamTeken` (naslepend), of `vfVlam` in Mwenge 1 tot 8 |
| `straal.webp` | de straal: 36 beelden branden (lus), 38 beelden losscheuren en doven | de Blast, de backjump en de zuil van de fontein: `vfSpuit`, `vfStap`, `vfStraalTeken` |
| `grond.webp` | vuur op de grond, lus van 32 beelden | verkoolde grond, brandende plassen en de vuurmuur (twee stroken over elkaar): `vfStrook`, `vfGrondTeken` |

- **Een straal** volgt de kop van de fakkel (`vfKop`) of zijn mond, en is precies zo lang als het bereik van de aanval. Daarna scheurt
  hij los en dooft hij op zijn plek in de wereld, ook als Amir geraakt wordt.
- **Nog met deeltjes** (`VS.kleur`, `vsVlam`): de embers, brandende vijanden, de vuurregen, de versterkte klap en Amir die zelf in vlam staat.
- **Terugval**: zolang een vel niet geladen is (`vfKan`), tekent het spel dat stuk nog met deeltjes.
- **Offline**: de vellen zitten in "Download voor offline", net als elke andere webp (`KEEP_EXT` in `tools/gen-offline-manifest.py`, `isAsset` in `sw.js`).
- **Opnieuw bakken**: `python3 tools/vuuramir/vlambak.py karakters/amir/vuur/bron/clips`. Sinds 27-12-2026 komen de vellen uit de originele video's; daarvoor uit
  schermopnames, en stonden zes beelden van de fakkelvlam verwisseld (126 t/m 131 voor 120 t/m 125), dus hij sprong een keer per lus.
- **Bron** (Grok): vlam ac95ed83-2fcc-4245-a25b-26ec7e368b11, straal b76c7e14-e4bd-430a-a6ce-281328baa54e, grond
  4cbc8b35-8076-4bef-93ee-d581a9192b8d. De prompts: `claude/vuurspuwer_vuur_grok.md` in het project.

## Licht houden (`vaVul`, `vfBak`, 24-12-2026)

Gemeten in Mwenge 10: gewoon spelen kost bijna evenveel als met de stokken, maar de eerste Blast zette het spel een kwart seconde stil, en
dat kwam terug als hij even niet spuwde. En hij hield met het Chromebook-profiel zo'n 350 MB meer vast dan de stokken; nu zo'n 150 MB.

- **De vlammen**: een browser gooit een uitgepakt vel na een paar seconden weg (`straal.webp` is uitgepakt 39 MB), dus vooraf een keer tekenen
  helpt niet. `vfBak` maakt er bij het laden eigen doekjes van, een per beeld (`va.cel`), de straal op de maat die het scherm vraagt
  (`vfCelMaat`). `vfCel` tekent die. De vlam op de fakkel blijft een vel: die is klein en elk beeld in gebruik.
- **De beelden**: elk samengesteld beeld wordt bijgesneden bewaard (`c._u`, het vak uit `vaKader`). Alleen de laatste 40 (`VA_VOL`) staan op
  hun volle doek; `vaVul` zet een beeld terug. Bewaar dus geen doek van hem voor later, vraag het op met `vaDoek` of `vaVorm`.
- **Met de kleine spriteset** (Chromebook-profiel, weinig geheugen) stelt hij zijn beelden samen op 60% (`VA_K`). Er zijn geen bestanden in `klein/`.
- **De schaduw** (`amirSilhouet`) wordt voor hem ook bijgesneden bewaard (`sx`, `sy`).
- **Proef**: `node tools/vuur_licht_test.js [--cb] [--shots map]`: de beelden en schaduwen gelijk aan een vol doek, het geheugen, en de Blast na 12 s rust.
- **De vlam op de fakkel vooraf klaar** (31-12-2026, `VL.bak`, `vlVlamBeeld`, `vlVlamGebakken`). Aanleiding: lag in Kofara (testlog 30-12-2026 23:49). Op Toms computer
  kostte Torch er 18 ms per beeld (43 fps) en de stokken 13 ms (52 fps). De vlam (2 lagen van `VL.plak` plakken) werd elk beeld opnieuw opgebouwd. Nu staat elke
  stand een keer op een eigen doekje: het beeld van de clip, de hoek, de lengte, de maat en de kleur, hooguit 900 (zo'n 50 MB; de langst ongebruikte gaat eruit). Wat
  tussen twee standen zit draait en rekt hij bij. Een nieuwe stand krijgt niet meer plakken dan zijn bocht vraagt (`knik`, `vlHoek`), want in een slag of ren komt er
  vaak een stand bij. `VL.bak.aan = false` geeft de oude weg, om te vergelijken. Zonder grafische kaart, per vlam: oud 2 tot 3 ms, een nieuwe stand 1,3 ms, een
  bewaarde 0,3 ms. In het begin is bij slaan en rennen drie kwart nog nieuw; hoe langer je speelt, hoe minder. Alleen de verhouding telt; op een echte computer nog niet gemeten.
  De treffer (`vlPlof`) bouwt nog wel elk beeld op.
- **Nog open**: niet gemeten op een echte Chromebook.

## De naslepende vlam (`VL`, 24-12-2026)

De standaard voor Mwenge 9, de sandbox en elk volgend level met `vuur`, tot Tom hem aanpast. **Mwenge 1 tot 8 houden de oude vlam** met
`vuur.vlam: 'oud'` (`vlNieuw`): altijd rechtop, met losse druppels bij elke zwaai. Alleen beeld: schade, bereik en tijden zijn niet veranderd.
Tom koos de waarden in een vergelijking buiten het spel.

- **Naar achter**: de vlam hangt aan een veer (`vlStap`). In een slag staat de hoek vast (`kantel`, 55 graden, tijden in `naar`): naar achter tot na de
  treffer, bij de doorzwaai de andere kant op. Daarbuiten trekt de snelheid van de fakkel hem weg (`ren`, 1,3): in de ren, de sprong en de rol. Stil is rechtop.
- **Uiterlijk**: 70% groot, 70% dekkend, een rand die 35% doorzichtiger is en een kern die 60% feller is (`vlKern`, een eigen vel dat het spel zelf maakt).
  `vlLagen` tekent elke laag eerst dekkend op een doekje; anders geven de plakken strepen.
- **De treffer** (`vlPlof`, `vlPlofTeken`): een ster, een waaier van vlammen, vonken met de zwaai mee, en vlammetjes op wie leven verloor. Mis geeft niets.
  Alleen bij de zware fakkel (`vsKlapStap`); de snelle fakkel in de sandbox heeft alleen de vlam. De witte flits en het schudden zijn de gewone van het spel.
- **Laden** (Mwenge 9): de vlam is dan 0,72 tot 0,9 groot (`laden`; was 0,45 tot 0,7), want met de 70% erbij zag je hem niet meer kantelen. Een gok van Claude.
- **Uit, bewust**: de vuurveeg (een spoor achter de fakkel) en rook; Tom zette ze uit in de vergelijking.
- Rekentijd zonder videokaart: 1,4 ms per beeld voor de vlam, 3,6 ms erbij voor een treffer (0,25 s lang).

## Het idee
- De speer is afstand en precisie, de stokken zijn blijven staan en blokken, de vuurspuwer is **bewegen terwijl het vuur het
  werk doet**. Middenafstand is van hem; ver weg heeft hij niets.
- Alles met vuur zit op een knop (F of spatie): wat eruit komt hangt af van wat je doet.

## Besturing

| toets | actie | kost |
| --- | --- | --- |
| F tikken | de fakkelslag: de slag van de stokken (een halve), zonder slag 2 omdat die met de andere hand slaat | niets |
| F vasthouden en loslaten | de Blast: een stap erin, een kegel vuur, en een stukje terug | 1 slok, vol geladen (0,8 s) 2 |
| Shift rennen en F (vasthouden mag) | een spoor, drie versies om te vergelijken (knop **Spoor**, `sbVuurSpoor`): **contact** (standaard), plassen die vertragen en vlam vatten als een vijand erin stapt, **drank**, die je zelf aansteekt, of **embers**, die na 0,8 s vanzelf ploffen | 1 slok per 3 |
| in de lucht F | de backjump: het vuur blaast hem naar achteren, en laat een vuurmuur achter | 2 slokken |
| V door vuur | zelf in vlam: 2 s sneller, vlammen achter hem, en F is meteen een volle Blast (knop **Rol door vuur**) | niets |
| bukken en F | hij komt overeind met slag 1 (een lage slag heeft hij niet) | niets |
| C | drinken: een druk is genoeg, het duurt altijd 2 s (`VS.drink.duur`) hoeveel er ook bij moet, en hij staat zolang vast (niet slaan, rollen, springen of bukken). Een treffer breekt het af; wat hij binnen heeft houdt hij | vult tot vol |

Laden kan alleen langzaam lopend (`laadLoop`). Rollen breekt het terugschuiven van de Blast af, niet het spuwen zelf.
Met te weinig drank komt er een rookpluimpje. Na 3 s zonder vuur en zonder vijand binnen 5 Amir drinkt hij vanzelf bij, een slok per 4 s.

**De slokken** (`VS.mond`, 5) staan als vijf oranje streepjes onder zijn levens (`vsBalk`); een halve slok is donker, en de rij trilt als hij te weinig heeft. De kosten zijn
gelijk gebleven (spuw 1, volle spuw 2, terugsprong 2), dus een volle mond gaat langer mee dan toen er 3 in pasten; alleen de fontein kost nog steeds alles.

## Hoe het werkt
- **De maten** staan bovenin `VS`, in Amir en seconden. De Blast haalt 2,5 Amir en vol geladen 3,5: altijd korter dan de worp
  van de speer. Binnen 0,8 Amir doet hij de helft, voorbij 60% van het bereik een kwart meer.
  (In Mwenge 7 geldt dat niet voor de korte Blast: overal 1.)
  **De Blast raakt alleen de voorste vijand** (`vsVoorste`, `vsBlastVer`), en de straal stopt daar ook: kort 0,75 schade voor 1 slok, vol 2 (was 1,25) voor 2.
  Meer vijanden tegelijk raakt hij met de backjump, de verkoolde grond, de fontein en de versterkte klap.
- **Raken**: `vsKegel` kijkt welke vijanden het front van het vuur bereikt (bij de Blast alleen de voorste), `vsRaak` roept de gewone hit-functie van de soort
  aan (`islotRaak`) met `vsSchade` als schade (gelezen in `fcHalf`). Vuur gaat door de dekking van een bandiet en langs kooi
  en zweep. Alleen het schild van de schildbandiet houdt het tegen (als een pijl, zodat er geen executie start).
- **Branden** (`vsBrandt`): alleen in vuur op de grond (verkoolde grond, brandende plas, vuurmuur): een kwart na 0,3 s (`begin`) en dan om de 0,7 s,
  en het stopt zodra hij eruit is. **Nabranden staat uit** (`VS.brand.na`, sinds 23-12-2026, een proef van Tom): een spuw of klap geeft alleen zijn eigen
  schade. Met `na: true` brandt wie geraakt is 3 tikken door en springt het vuur een keer over. Een tik gaat rechtstreeks van zijn levens af, anders
  zette de hit-functie hem elke tik stil. In Mwenge 4 brandt wie de Blast uit de rol raakte nog 2 s zichtbaar, zonder schade: daar rol je doorheen.
- **De vuurmuur** gebruikt het tegenhouden van de mierenmuur (`islotMuurWeer`, gedeeld met Jar o' Fire Ants): vijanden komen er
  niet over, wie erin staat brandt. Projectielen vliegen eroverheen.
- **Het spoor van drank** (`VS.plas`, `vsPlas...`): wie in een plas staat krijgt 45% van zijn tempo (via `mobTraagK`, dus lopen en
  slaan). Een plas ligt 9 s en brandt pas als iets hem aansteekt: de fakkelslag (gratis), een Blast of backjump, een
  brandende vijand of de vuurmuur. Het vuur loopt dan als een lont van plas naar plas; een spoor geeft een vijand een keer
  de klap en zet hem in brand. Wie later in het vuur stapt brandt ook. Amir zelf brandt er niet aan.
- **De contactdrank** is dezelfde plas met `contact`: 0,35 s na het gieten staat hij op scherp (rood, met vonkjes), en 0,28 s nadat
  een vijand erin stapt vat hij vlam, zodat hij er al in vastzit. Weglopen voor een achtervolger is dus de aanval. Zelf aansteken
  mag ook nog.
- **Zelf in vlam** (`VS.gloed`, `vsGloed...`): raakt hij in de rol een brandende plas, de vuurmuur of een brandende vijand, dan staat
  hij na de rol nog 2 s in vlam. F in die tijd is de volle Blast zonder laden en zonder drank, ook uit de sprint; F tijdens de rol
  breekt het laatste stuk van de rol af. Raakt die Blast iemand, dan is de rol meteen weer klaar, zodat hij door de brandende
  vijand kan rollen en opnieuw vlam vat. Over onaangestoken drank lopen steekt die aan. Het kost hem geen leven.
- **Embers** die door een Blast of backjump geraakt worden ploffen meteen en groter (`ember.groot`).
- **Het beeld**: de vlammen uit `VF` (zie De vlammen); de rest zijn deeltjes in vier lagen (rood, oranje, geel, kern), zonder donkere rand. `VS.punt` is
  de punt van de voorste stok per frame, uit `karakters/amir/stokken/bron/stokhoeken.json`. Stil staat hij in een blokframe
  (`vsPose`); `vsPoseSchuif` houdt zijn voeten onder zijn lijf.
- **Het geluid** (`VG`, `vg...`): vijf opnames uit `sounds/vuur/` bij de gewone en de volle Blast, de backjump, de fakkelslag en het drinken met C (vijf slokken over 2 s). De zwaai
  begint voor de treffer, zodat zijn piek erop valt, raak of mis; geraakt of dood dempt alles in 0,08 s. De rest (lege mond, laden,
  plassen, embers, de versterkte klap, de fontein) is ruis door een filter (`vsKlank`). Volumes, tonen en metingen:
  `sounds/vuur/README.md`. Proefrit: `node tools/vuurgeluid_test.js [1 tot 6, of sandbox]`.

## Outfits (`VUUR_OUTFIT`, 24-12-2026)

Acht outfits, te kiezen met de pijltjes naast de lobby van Survival en Co-op, alleen met **Torch**: Baobab Smoke (de basis), Palm Wine, Bone Ember, White Blaze,
Copper Flame, Dusk Kindler, Hibiscus Flame en Sunbird. In de Mwenge-levels en de sandbox draagt hij altijd de eerste van de lijst (`vaOutfitNu`). Torchbearer
(de getekende kleuren), Ash Drifter en Lava Drinker zijn eruit: het oranje met donkerblauw leek op Dragon Ball. Wie zo'n oude keuze bewaard had, krijgt de basis.

- **De keuze**: `mpBroekLijst` geeft met `mpVuur()` de lijst `MP_VUUR`; bewaard in `amir.vuuroutfit`, los van de stokken en de speer (`mpBroekSleutel`). `pvp.broek`
  is dan een id uit de lijst (`vu4` tot `vu11`); `broekKleurVan` maakt daar Homefinder van, voor de stokbeelden die hij nog leent. In de testlog staat de naam.
- **Het kleuren** (`vaKleur`, een keer per beeld in `vaDoek`): doelkleur maal helderheid gedeeld door `vref`, zoals `mkLap`. Achter het laadscherm (`vaAlle`), dat
  ook de beelden van een vorige outfit weggooit. Een kleur of naam veranderen: alleen `VUUR_OUTFIT` (geldig JSON houden, `zones.py` leest het ook).
- **De zonekaarten** (`karakters/amir/vuur/zones/<set>.png`): broek, doek, gordel met rafels, biezen, armband, steen, uit `tools/vuuramir/zones.py`. **Na `bak.py`, ook
  voor een nieuwe set, altijd opnieuw draaien**: zonder kaart komt `vaBinnen` nooit klaar en speelt hij met de beelden van de stokken. `--check` zegt of ze passen,
  `--kijk <map> vu4` maakt gekleurde vellen; White Blaze is de strengste test. In `HAND` staan plekjes in pixels van het vel: na een nieuwe bak nakijken.
- **Een licht doek** (Bone Ember, Sunbird) laat elke harde grens in de zonekaart zien. `vaZacht` mengt daar de kleuren, en de gordel is 0,69 keer het doek
  (40 gedeeld door 58, uit `vref`), zodat plooien die in de kaart half gordel zijn niet spikkelen. Doe dat ook bij een volgend licht doek.
- **De oude steel in zijn vuist**: `zones.py` haalt een los donker stukje bij de greep van de fakkel uit de kaart (`GREEP`).
- **De vlam in de lobby** is die van het spel (`mpVuurTeken` met `vlVlamTeken`), sinds 24-12-2026; daarvoor stond er de oude, rechte vlam. Sinds 27-12-2026 ook even groot als in het spel met volle lading (1,25).
- **Geen blauw**: dat lijkt op het kleed van de bandiet. Het turquoise van Sunbird koos Tom zelf.
- **Van een teamgenoot**: `vaOutfitVan(p)`. **Te koop** in de Play Points Shop onder Torch (27-12-2026), alleen Baobab Smoke heeft iedereen: `notities/play-points.md`. **Nog niet**: in het Duel, huidtinten. Bij White Blaze is in een paar beelden
  van het rennen een stukje bies als broek gekleurd.

## Nog niet
- Bazen branden niet; Reinier krijgt van elke spuw een gewone treffer. Nyundo, Murghtaan en de panter voelen de fakkel en het vuur nog helemaal niet (gemeten 28-12-2026): alleen de schouderstoot raakt ze.
- Een muur of huis tussen jou en de vijand houdt de spuw nog niet tegen.
- Eigen beelden voor een lage slag en eventueel de versterkte klap; eigen geluiden voor wat nog ruis is, en een raakgeluid voor de fakkel.
- Ideeën voor later: **Douse** (gebukt F vasthouden: nat spugen zonder vuur, daarna met de fakkel aansteken), **Fire Eater**
  (vuur ophappen, dan een Dragon Breath), upgrades op de kalebas (olie, peper, een vierde slok) en op de fakkel.
