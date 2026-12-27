# De gids How to fight (`VECHTGIDS`)

Gebouwd op 26-12-2026, op 27-12-2026 opnieuw ingedeeld. Per stam een **core kit** (een filmpje met de kern van de kit, het logo, een slogan, wat lore en
vijf abilities) en een **verdieping** (Mwenge zes filmpjes, Bhubesi acht, Mkuki drie; is `diep` leeg, dan is er geen knop Go deeper). De vier upgrades van Bhubesi staan in zijn verdieping, die van Mwenge horen in de winkel, maar staan daar nog uit. Niet verwarren met `GIDS`, dat is de gids-figuur uit de tutorial.

## De drie stammen (`STAMMEN`)
Besluit van Tom (26-12-2026): in de lobby kies je een naam, met het wapen er klein onder: **Mkuki** (Spear), **Bhubesi** (Induku sticks)
en **Mwenge** (Torch). Mkuki is speer en mwenge fakkel in het Swahili, ibhubesi is leeuw en induku vechtstok in het Zulu. "Induku" staat
alleen waar je hem kiest; in de uitleg en de winkel heten ze gewoon sticks. War staff viel af (dat is een lange stok), en lion tribe
ook (dan zie je niet welk wapen je kiest).
- **De popup** (`#stampop`, `stamPop`): met de muis op een knop, of met Tab, speelt naast je Amir het filmpje van die stam, met de titel
  en een zin. Hij kiest niets en vangt geen muis. De naam staat ook op de kaartjes van je teamgenoten en op de tab in de gids.

## In het spel
- **Het kaartje** (`#vgkaart`, `vgKaart`): onder de wapenkeuze in de lobby, solo en samen, in Survival en in de Co-op episode. Het speelt
  `design/vechtgids/<wapen>/card.webm` (0,1 MB) en staat stil zodra de gids open is of de lobby dicht. Op een laag scherm wordt het
  smaller, en onder 640 px is het alleen de tekst (de regel met toetsen eronder valt onder 660 px weg). Alle drie de stammen openen de gids (sinds 27-12-2026). Een stam zonder rij in `VECHTGIDS` heeft het filmpje wel, met
  zijn naam erin, maar het opent niets; onder 680 px hoog valt het weg.
- **De core kit** (`vgCore`, `vgKies`): het grote scherm speelt `kern`; de namen in beeld en de kaart die oplicht komen uit `kern.namen` (vanaf welke seconde).
  Klik op een ability en zijn eigen filmpje speelt; heeft hij er twee (Fire breath: Small fire en Big fire; Full Circle: een blinde vijand en After a miss; Throw: de worp en Pick it up), dan achter elkaar. Terug met de knop
  Full core kit linksboven in beeld, of nog een klik op dezelfde kaart. `vg.nr` is -1 bij het hele filmpje.
- **De verdieping** (`vgDiep`, `vgGroot`): een kaart per filmpje, bij vier in twee rijen van twee (`.gzes.vier`), bij drie een rij in het midden (`.gzes.rij`), bij meer dan zes vier op een rij (`.gzes.acht`). Een upgrade uit de winkel heeft `winkel: true` en krijgt het label Shop upgrade (`vgWinkel`). Het filmpje speelt in de kaart onder de muis, de rest toont een plaatje (`<clip>.webp`, `FOTO` in het opnamescript); een klik maakt hem groot.
- **Toetsen**: de pijlen kiezen de volgende, Esc of ernaast klikken sluit. De start van het potje sluit hem ook (`mpBroekStart`). Een tab met logo per stam in `VECHTGIDS`.
- **Maat**: alles schaalt met `--u`, een pixel van het ontwerp (1180 bij 700), dus het past op elk laptopscherm.
- **Brandstof** staat als rode blokjes achter de toetsen (`vuur`, `vgToetsen`). Slaan is gratis en heeft dus geen blokjes.
- **De winkel** (`WKK_FILM`, `wkkTip`), **staat uit** (Tom, 27-12-2026, voorlopig; `WKK_FILM.aan` op `true` zet het weer aan): Strong shoulders, Both shoulders (twee keer het filmpje van Shoulder slam boven elkaar) en Momentum. Het kaartje links van de
  upgrade speelt het filmpje onder de muis, en blijft staan zolang de upgrade gekozen is.
- **Laden**: er speelt altijd een filmpje tegelijk (in de winkel hooguit twee), en het komt pas binnen als je het kiest.
- **Taal**: de namen van de aanvallen blijven Engels, de rest staat in `VECHTGIDS` als `[Engels, Nederlands]`. Schrijf "brandstof" (fuel), niet "vuurpunten", en
  "Shoulder slam", nooit "stoot".

## De pijl See how to play (`VG_PIJL`, 27-12-2026)
Tom: in de lobby wijst altijd een pijl naar het kaartje (eerst alleen de eerste twee keer, maar hij staat er goed en het zijn testers). In het Nederlands: Bekijk hoe je speelt.
- **Beweegt of stil**: hij beweegt en het kaartje gloeit tot die tester de gids een keer opende, daarna staat hij stil (`.rust`; keuze van Claude: wat altijd
  beweegt zie je niet meer). De eerste twee keer dat hij 1,5 s in beeld stond (`keer`, `telNa`) worden bijgehouden. De gids werd voor 27-12-2026 niet bijgehouden, dus iedereen begint op nul.
- **Waar**: naast het kaartje, met een gloed eromheen. Staat daar een teamgenoot, de kaart van The Raid of de popup van een stam, dan op het kaartje zelf (`#vgrij.in`).
- **In de Sheet**, zonder iets nieuws in het Apps Script. Op het tabblad **Play Points** komt in `bezit` van die tester `titel:~gids pijl 1`, `titel:~gids pijl 2` en
  `titel:~gids geopend` te staan (`vgPijlSheet`, dezelfde truc als het cadeau). Een merkje kost 1 punt, dat het spel er net voor geeft: het saldo blijft gelijk, maar
  `verdiend` en `uitgegeven` gaan elk 1 omhoog. In de **tester-log** komt een regel met soort `gids`, het wapen, en in `extra` bij `wat`: `pijl 1`, `pijl 2` of `geopend`.
- **Ander apparaat**: het klopt overal waar de tester zijn pin heeft ingevuld. Zonder pin of verbinding telt alleen dat apparaat (`amir.vgpijl.<naam>`), en het
  haalt de Sheet later in. De designer telt alleen op zijn apparaat (en in de log).
- Test: `node tools/vechtgids_test.js --deel pijl`, met een nagebootste Sheet.

## Een wapen erbij
1. Neem de filmpjes op met `tools/vechtgids_clip.js`: een rij in `START` (het lege level), een in `CLIPS` en de clip van het kaartje in
   `KAART`. De uitleg staat bovenin het script. Eerst `--proef`, dan scherp.
2. Een rij in `VECHTGIDS` (`onder`, `slogan`, `lore`, `tekst`, `kern`, `core`, `diep`) en zijn logo in `STAMMEN` (`design/tribes/<logo>/logo.png`): de sleutel is `speer`, `stok` of `vuur` (`vgWapen`), de map staat in `STAMMEN`. Haal
   zijn clip dan ook uit `ALLEENKAART` als hij een eigen aanval in de gids wordt, en kijk of het kaartje past op 1280x640.
3. `python3 tools/gen-offline-manifest.py` en `node tools/vechtgids_test.js`.

## Wat de filmpjes van Torch leerden
- **Klopt het nog?** De getallen in de teksten staan los van de code (2,5 s, 8 s, 20%). Verandert de kit, kijk dan de tekst en het filmpje na.
- **Halve snelheid** rond de treffer: op vol tempo zie je niet wat er gebeurt. Niet het hele filmpje, alleen het moment zelf.
- **Een verschil moet je zien.** Rennen de bandieten in een dichte rij, dan pakt de gewone schouderstoot ze ook allemaal en lijkt Strong
  shoulders niets te doen. In de clips staat er een gat achter de voorste (`gat`). Momentum staat naast zichzelf zonder Momentum.
- **Vaste camera** en een lege plek (in Mwenge 13 op -2300): de gewone camera schuift Amir uit de uitsnede.
- Een bandiet met 3 levens is na een combo soms al dood; in Burning slam en Momentum heeft hij er 5 (`hp`).

- **Een filmpje eindigt met alle vijanden dood** (Tom, 27-12-2026). Daarvoor hebben ze soms minder leven (`hp`) en komen ze trager uit het vuur (`rem`).
- **Geregisseerd** in `kern`: Fire leap op drie, Small fire op een vierde achter hem, Shoulder slam terug het vuur in, tik en klap, een rol en een slok op halve snelheid.
  De vlammetjes van de rol doven voor de slok (`doof`), anders zie je de kalebas niet. In het spel blijven ze.
- `lane`: twee keer Fire leap legt een aaneengesloten laan en een rol gaat er helemaal doorheen (`VS.doorrol`: gaten tot 0,6 Amir tellen als een laan, hooguit 4,8 Amir ver).
- `bolt` (Burn projectiles): Fire leap verbrandt de eerste pijl, na een slok raakt Big fire de tweede pijl en de schutter tegelijk. De schutter staat stil (`plek`) en wacht
  met herladen (`wacht`), want hij blijft uit zichzelf buiten bereik (Big fire reikt 3,5 Amir, Small fire 2,5).
- Vanaf het begin van Fire leap duurt het ongeveer 85 beelden (1/60 s) voor Amir weer iets kan; voor een Small fire houdt hij F 45 beelden vast, voor een Big fire 80.
- **Let op de namen in de code**: `vgSpeel` is het geluid van de vuurspuwer, niet van de gids (die heeft `vgDraai`). Een tweede functie met dezelfde naam laat het spel bevriezen bij een rake klap.

## Sticks: de filmpjes (26-12-2026)
In het spel sinds 27-12-2026: `kit` is de `kern`, de core kit is Two strikes, Block, The counter, Low strike en Ground slam (Low strike zit niet in `kit`), de
verdieping The rhythm, Block a bolt, Beat a shield en Low strike on a hyena, en daaronder de vier upgrades (`wide_quake`, `shockwave`, `lion_claw`, `gold_king`) met het
label Shop upgrade. In Beat a shield en Block a bolt leeft de vijand aan het eind nog. Ze staan in `design/vechtgids/sticks/`.
Het kaartje `card.webm` dat al in de lobby speelt is de clip `kaart`. Alles is de kit van Survival en Co-op, nagemeten in de log.

| film | naam | toetsen | wat er gebeurt |
| --- | --- | --- | --- |
| `kit` | de hele kern in een filmpje (27-12-2026) | F, F, C, F, dan in de lucht ↓ + F | twee slagen, blok, counter (STUNNED), en de Ground slam doodt hem en een tweede bandiet. Die tweede komt al gewond aan (`erbijHp` 0,5), want de tweede in de rij krijgt van de slam maar een half leven |
| `two_strikes` | Two strikes | F, F | twee keer een half leven; daarna gaat hij in dekking, een derde slag ketst af |
| `block` | Block | C vasthouden | zijn klap kaatst af, alleen van voren, hooguit 3 s |
| `counter` | The counter | C, dan F | een heel leven en 2 s STUNNED, alleen na een gevangen klap |
| `low_strike` | Low strike | ↓ + F | naast elkaar: van ver een heel leven, van dichtbij een half |
| `ground_slam` | Ground slam | in de lucht ↓ + F | de eerste twee van drie bandieten geraakt |
| `rhythm` | The rhythm | F, F, C, F, dan F, F | een gewone bandiet (3 levens) dood, Amir niet geraakt |
| `bolt` | Block a bolt | C vasthouden | de pijl kaatst af (een dolk ook) |
| `shield` | Beat a shield | C, dan F | zijn sprong geblokt, de counter haalt een stuk schild weg (geen stun) |
| `hyena` | Low strike on a hyena | ↓ + F | in een klap dood |
| `wide_quake` | Wide quake | in de lucht ↓ + F | onder elkaar: twee van de vijf geraakt, of alle vijf |
| `shockwave` | Shockwave | in de lucht ↓ + F | onder elkaar: dezelfde klap, veel verder terug |
| `lion_claw` | Lion Claw sticks | F, F, C, F | onder elkaar: na een ronde nog 1 leven, of dood |
| `gold_king` | Gold King sticks | C, dan F | onder elkaar: een stuk van het schild, of het hele schild |

Bewust weggelaten: heavier en Hardwood sticks (alleen aan de levensbalk te zien), Ardhi's Grip (een kleine kans), Silver Pride en Kovu
(geen aanval), de stokexecutie (zit niet in Co-op), en een bandiet van een galerij slaan (vraagt een andere plek).

Wat dit leerde voor het volgende wapen:
- **De winkel nabootsen.** Buiten Multiplayer geeft `mpKoop()` niets, en dan is de Ground slam op volle sterkte. `START.sticks` geeft een lege winkel
  (`KOOP`), en `koop` in een clip zet er een upgrade in. De winkelstok moet je eerst laden (`stokSkinLaad`), anders houdt hij de gewone stok vast.
- **Een blok vraagt een kwetsbare Amir** (`kwets`): is hij onaantastbaar, dan vangt het blok niets.
- **Reageren in plaats van tellen**: met `dan` wacht een toets op wat de vijand doet (`als`), dus het blok valt altijd op tijd.
- **Een vijand die niet in het level staat** (de hyena) laadt zijn beelden niet, en dan tekent het spel niemand: `START` zet hem erbij.
- De regels met een ! in de log zijn het bewijs: levens, schild, blok en stun, met het beeld waarop het gebeurt.

## Mkuki (Spear): de filmpjes (27-12-2026)
In het spel sinds 27-12-2026 (`kit` is de `kern`). De lore en de slogans van Mkuki en Bhubesi schreef Claude. Ze staan in `design/vechtgids/spear/`. Het kaartje
`card.webm` dat al in de lobby speelt is de clip `kaart`. Van Tom: de basisaanval komt eerst, de naam noemt die aanval (dus niet Keep
your distance), de lage zwaai hoort bij de kern, en de naam Blinding Sweep.

| filmpje | wat | toetsen | wat je ziet |
| --- | --- | --- | --- |
| `kit` | de hele kern in een filmpje | alles hieronder | steek, duw, steek; een worp; zand op drie tegelijk; Full Circle op de eerste, de lage zwaai op de andere twee. Alle vier dood |
| `stab_shove` | Stab and shove (naam: voorstel van Claude) | F | op afstand een leven, te dichtbij de duw zonder schade, op afstand weer raak |
| `throw` | Throw | F vasthouden, E | van ver een leven, de speer van zijn rug, een steek, en de geworpen speer oprapen |
| `throw_pickup` | Pick it up (tweede filmpje van Throw) | F vasthouden, E | met maar een speer: na de worp lege handen, het E-knopje van het spel bij de speer, en E raapt hem op |
| `low_sweep` | Low sweep | ↓ + F kort | raakt links en rechts tegelijk |
| `blinding_sweep` | Blinding Sweep | ↓ + F vasthouden | iedereen voor je die je aankijkt en binnen `STOF.bereik` staat is blind |
| `full_circle` | Full Circle | F op een blinde vijand | telt dubbel: twee levens in een klap |
| `full_circle_miss` | After a miss (tweede filmpje van Full Circle) | F na zijn misser | Amir stapt weg, de bandiet slaat in de lucht en staat `FC.openT` (0,9 s) open: Full Circle, gewone schade (alleen blind telt dubbel) |
| `roll_throw` | Roll throw (verdieping) | V, dan F | onder een pijl door, en een perfecte worp uit de landing |
| `dash_stab` | Running stab (verdieping) | Shift + ← + F | steek uit de sprint, van 2,1 Amir ver (een gewone steek haalt ongeveer 1,1) |
| `back_throw` | Turn and throw (verdieping) | → + V, dan ← + F | wegrollen en teruggooien (de contra-worp) |

- **Omlaag mikken staat er bewust niet in**: dat kan alleen in Test 71 (`worpOmlaag`), niet in Survival of Co-op. **Winkel**: de upgrades van Full Circle, de Pathfinder
  Spear, de Shield Piercer, Ardhi's Reach, het extra speerslot en gif.
- **Een bandiet weert na een treffer 1,15 s alles af** (`BAN_INV_T`). Een steek vlak na een steek of worp doet niets: wacht op `inv`. Alleen
  Full Circle slaat erdoorheen.
- **De duw komt pas als hij echt tegen Amir aan staat** (`shoveDoel`). Uit zichzelf stopt een bandiet op steekafstand, dus doet Amir een stap
  naar hem toe.
- Veel bandieten komen al gewond aan (`hpNu`, `erbijHp`), zodat ze in het filmpje dood kunnen gaan. De schade zelf is echt.
- **De ren**: het opnamelevel is een oud testlevel en heeft de oude ren (`REN_KLEM_OUD`), dus `START.spear` haalt het uit die lijst. Op 27-12-2026 zijn de zeven filmpjes
  waarin Amir rent opnieuw opgenomen met de klem-ren (`notities/ren.md`), en Pick it up met de nieuwe ren zonder speer; in de twee zandfilmpjes, de lage zwaai en het kaartje rent hij niet.
- `geenRug`: zonder speer op de rug. Die staat in de duw, de zwaai en het zand los naast Amir getekend.
