# Five Lives, de onderwijk van Ishmul (Stad 33 en 38)

`FL`, `STAD_33`, `STAD_38`, level-veld `fiveLives: { x, plan }`, `tools/fivelives_test.js`, platen in `design/stad/fivelives/`

Toms ontwerp "Onder de bogen" (01-01-2027): een gewelf onder de rijke straat, zo breed als een survival-map (22 Amir), met drie looplagen
en zonder ladders met E. Nu alleen een testlevel, nog niet in Survival of Co-op.

- **Twee versies.** `FL_1` is Stad 33, `FL_2` (`fiveLives.plan: 2`) is Stad 38, na Toms eerste rondgang (01-01-2027). `flLaadLevel` zet `FL` op het plan van het
  level; `FL_2` neemt alles over wat er niet in staat. Anders in Stad 38: de twee hoge huizen zijn gewone huizen zonder looplaag ervoor en je staat achter de
  kantelen (`FL.kantel`: die strook ligt over wie op het dak staat), de galerijen zijn korter, rechts ligt een strook vrije straat naast het huis, de ton is een
  kist, de kelderdeur links zit in een eigen boog, en de kuil heeft een gemetselde rand. De platen staan in `ronde2/` (bakscript `plaat11.py`). Geen trap of hek
  rechts: Tom vroeg ruimte, geen extra voorwerp.
  Na zijn tweede rondgang: twee gelijke kisten zijn samen een laag en de balen staan erachterop als trede (`FL_2.dun`), het huis staat voor de galerij (het
  dek loopt de muur in), en de dakrand ligt op de muur zelf, niet op de balkkoppen (`flVuurKnip` houdt vlammen binnen die rand).
- **Verloop.** Je begint op straat, op de takel. Sta je erop, dan zakt hij na `takel.wacht` s door het luik naar beneden. De straat erboven
  (rivier, kademuur, dichte poort rechts) is de ingang, er wordt daar niet gevochten. In een gevecht gaat de takel niet naar de straat;
  de knop `Back to the street` laat hem dat wel doen (voor later, in de campagne).
- **Platen.** `straat.webp` en `onder.webp` zijn in een keer gebakken (Stad 33: 184 px per Amir, Stad 38: 216, dat is `FL.px`; de losse stukken van de takel zijn in beide 184, `FL.pxLos`), met het licht erin, zonder figuren, vlammen en takel: die
  tekent de code (`flTeken`). De tekening zelf is 216 px per Amir: wie verkleind bakt, maakt het beeld wazig (Tom, 01-01-2027: "minder scherp dan Ishmul").
- **Maten.** Alles in Amir: x vanaf het nulpunt van het level (`flX`, `flA`), hoogtes vanaf de looplijn beneden. Verander je een plaat, verander
  dan `FL.vast` (daken en galerijen, ook voor vijanden), `FL.dun` (opstapjes, alleen Amir en de chaser), `FL.klim` en `FL.in` mee.
- **Hoogtes.** 0, 1,65 (daken) en 3,12 (galerijen), straat 6,22. Elke stap is hooguit 0,77; een sprong haalt 0,83.
- **Ingangen.** Negen: twee zijkanten, drie deuren beneden, twee deuren boven, de kooi met de hyena en de takel. De plek komt uit een knikkerzak (`flIngang`, past deze bij de soort: `flMag`).
  Staat Amir op een dak of galerij, dan komt ruim de helft aan zijn kant boven uit.
- **Achter de doeken** (alleen `FL_2`, ronde 10): gewone bandieten en chasers klimmen achter het rode en het blauwe doek van achteren het lage dak op (`flDoekStap`).
  Tot `doekT.tot` is het alleen een tekening achter het doek (`flDoekTeken`), daarna een echte vijand, en het doek vervaagt over hem heen (`flDoekVoor`).
  `doekL.webp` en `doekR.webp` zijn dezelfde doeken als in de plaat, los uitgesneden (`plaat10.py` in de projectmap).
- **Eraf**: een gewone bandiet op een dak of galerij loopt de rand af als Amir lager is (`flAfKant`), en springt van de rechtergalerij over de spleet naar het dak ernaast als Amir daar staat (`FL.over`).
- **Eerst in beeld, dan aanvallen** (Tom, 02-01-2027, voor elke soort): zolang een vijand nog niet in beeld is geweest (`s.flIn`, `flInBeeld`) houdt `flKlem` zijn spawnrust (`mpRustTot`)
  vast, dus hij loopt wel maar valt niet aan. Daarna nog `FL.binnen` s, en vanaf dan komt hij niet meer buiten het stuk waar Amir kan komen (`FL.rand`). Staat Amir vlak bij de ingang, dan
  schuift `flKlem` hem naar binnen, anders blijft hij op slagafstand buiten beeld staan. Een nieuwe soort moet `mpRustAan` lezen voor elke aanval; staat hij stil zolang hij mikt, kijk dan ook
  naar `flWacht` (zoals de schutter en N'dondo). Een schutter wijkt niet verder dan waar Amir kan komen (`flBuiten`).
- **De takel** (`flTakelStap`): fases boven, zak, vloer, weg, onder, op, hijs. `flT.h` is de hoogte van het plateau. Boven 0 is hij een gewoon bewegend plateau
  (`flPlats`, `rijs: true`), eronder is hij de vloer van de kuil (`flVloer` in `terrainH` en `grondVloer`, en `vloerBij`).
- **Het luik** sluit de kuil zodra de takel weg is. Gaat hij open terwijl je erop staat, dan val je op de takel en kom je mee naar boven: nooit de afgrond in.
  Een vijand die erin valt ook; een lijk verdwijnt mee in het donker.
- **Camera** (`flCamY`, `flCamKlem`): dezelfde regels als in Ishmul (Tom, 02-01-2027; vervangt het stilstaande beeld). Zijn vloer ligt op 82% van het scherm en de camera gaat mee omhoog, tot
  de bovenkant van het beeld op `kijk.plafond` zit: het plafond hoef je niet te zien, en op de galerij blijft de vloer beneden net in beeld. Op een hoog scherm zakt het beeld zo ver dat er niets
  boven de plaat uitkomt (`kijk.top`). Links en rechts stopt hij bij de rand van de plaat (Ishmul doet dat alleen rechts). Een extra muur met een gang links is op 02-01-2027 weer weggehaald: Tom had er niet om gevraagd. Op de takel gaat hij helemaal mee naar de straat.
  Hij kijkt naar `camFloor`, dus bij een sprong blijft het beeld staan.
- **Geluid van de takel**: stopt zodra hij stilstaat (`flTakelStap`), want `takelGeluid` is een lus.
- **Chaser** (`flKlimDoel`): vaste route per kant. Het gewone zoeken (`BAN_OP`) zag een opstapje vlak onder een galerij niet. Staat hij boven aan de verkeerde kant van de kuil, dan springt hij er eerst af.
- **Kelderdeur** links beneden: de deur naar de kelder van The Water Court. Nu alleen te zien.
- **Vechten**: Stad 38 heeft sinds 01-01-2027 `fiveLives.vechten: true` (Toms ja); er komt pas iets als je op een knop drukt. Stad 33 is alleen om rond te lopen.
- **Survival solo** (Tom, 01-01-2027: "kunnen we er niet gelijk een survivor test ronde van maken?"): de kaart **Five Lives (test)** in de lobby van Survival, `MPC_KAARTEN.fivelives` met
  `MP_FIVE_LEVEL` (Stad 38 plus het speerrek en de kamers van Duka en Bibi Shani). Rondes, goud, tonnen, winkel en score zijn die van Survival. `solo: true` in `MP_KAARTEN`: niet in Co-op
  met anderen, want de takel gaat nog niet over de lijn; ook niet in Random.
  - Je begint boven op de takel; de eerste ronde wacht tot je beneden bent. Na de winkel sta je beneden en komt de takel leeg naar beneden.
  - **De put** (`flSpawn`): in elke ronde vanaf 2 komt de eerste mens met een of twee anderen uit de put, daarna een op de drie mensen. Nooit een alleen (Tom: "dat zijn er altijd meer
    tegelijkertijd"). Is er niemand voor erbij, dan komt er een bandiet extra. Blijft Amir op de takel staan, dan komen ze na 6 s van de zijkanten (`flOmleiden`).
  - De hyena komt uit de kooi als die vol is. Kooiman, Reinier, N'dondo en Joyembe komen alleen van de zijkanten (`FL_ZIJ`); boven komen alleen bandiet, chaser, schildman en schutter (`FL_BOVEN`).
  - `flAan()` is uit in de winkelkamers (ver van de wijk). Wie nog in de put of achter een doek zit telt mee voor de ronde (`flOnderweg`).
- **Laadscherm** (`#laad.fivelives`, gezet in `laadPoort` op de naam van `MP_FIVE_LEVEL`): `design/menu/laadscherm_fivelives.jpg`, 2560x1440. Gemaakt uit het origineel in
  `design/menu/bron/` (1792x1008): vergroot met Lanczos, licht verscherpt (straal 1,3, 70%), jpg 88 zonder kleurverkleining. Op 1920 breed is dat zichtbaar scherper dan 1792 oprekken.
- **Knoppen bij vechten**, linksboven: zes rondes (`FL.rondes`), de takel met twee bandieten, een vijand per soort en Clear.
- **Testen**: `node tools/fivelives_beeld_test.js` (de camera, en elke soort komt eerst in beeld; per deel `camera`, `links`, `rechts`, `vlakbij`, `hoek`, hooguit twee tegelijk), `node tools/fivelives_survival_test.js deel 1` tot `deel 4` (Survival), en `node tools/fivelives_test.js`, of `deel 1` tot `deel 5` tegelijk (hooguit twee per keer); `foto <map>` maakt beelden.

Smaak van Tom: niets met het getal vijf of uitleg over de naam, geen hekje voor een opening waar vijanden uit komen, het paleis niet in elk beeld.
