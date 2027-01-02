# The Dye Court (de Verfhof) van The Dye Yard

**Status (26-12-2026): Stad 24 (`STAD_24`) staat er, en de hof hangt aan The Dye Yard in Co-op (stap 4, wacht op Toms akkoord op de beelden).** De Verfhof is het verlengde van The Dye
Yard: een binnenplaats met verfputten onder straatniveau, een straat die er als brug overheen loopt, en op die straat de verftoren
en een tempel. **Het normbeeld en wat er nog bij komt (de savanne, de kelder, aankoppelen aan The Dye Yard) staan in
`notities/dye-court.md`**, met de maten en de vragen aan Tom.

**Namen in het spel sinds 26-12-2026:** de map is Kofara, the Dye City; de hof is The Dye Yard. Hieronder staan nog de oude namen (The Dye Yard is de straat, The Dye Court de hof).

## Hoe de code werkt

Dood tijdens de winkelronde, of gereset door de designer: de plekken komen uit `wcP()` (niet uit `WC`, dat is alleen Ishmul), dus je staat
op straat voor de hof op. De berichten `dsr` en `dsz` sturen de plek ook in Amir mee (`vhNetStand`).


Alles staat onder de kop "de Verfhof" in `index.html`: de maten in `VERFHOF` (overgenomen uit `plaatsing.json`, dat bestand leest
het spel zelf niet), de functies beginnen met `vh`. De haven (Stad 27, `notities/haven.md`) deelt deze code met eigen maten: `vhMaten` wisselt `VERFHOF`. Een level krijgt de hof met `verfhof: { x, deur }`: `x` is het midden, `deur` is
`zon`, `legende` of `oog`.

- **Maten.** `vhX` rekent van Amir (x uit `plaatsing.json`) naar het level, `vhA` terug. Beeld en looplijn gebruiken dezelfde som, en na
  een ander venster blijft hij op dezelfde plek (`vhStap`).
- **Hoogtes.** De straat is 0, de hofvloer `vhHofH()` (-1,938 Amir). Zo klopt alles naast de hof met de gewone stad. `terrainH` geeft de trap en de hof (`vhGrond`), en de straat naast de trap; over de hof ligt de brug als
  dunne vloer (`vhPlats`, soort `verfbrug`). `vhNeer` onthoudt dat hij de trap nam: dan telt de brug niet mee (`vhNegeer`). Let op: `supportHeight` geeft 0 voor "geen steun", daarom
  vraagt `updateJump` in dit level niet nog eens de grond op.
- **Wat aan de hof vastzit** (kistje, kruik, poort, volk, wacht) heeft in het level `verf`: x in Amir van de hof. Een Amir groeit mee met het scherm,
  dus `vhZet` rekent de wereld-x uit. `brug: true`: over de hof op straathoogte (`volkVloer`). `pad` uit `verf: [l, r]` voor wie rondloopt; `vrij: true`:
  hij begint buiten in plaats van uit een deur.
- **De luifel.** `vhLuifelPlat` is een gewone verende doek (`stadPlats`, `veer`, `kraam: 'vh'`), getekend door `vhLuifelTeken`: een kuil onder zijn voeten en
  naveren (`stadDoekDip`). Sinds 28-12-2026 zoals de andere luifels: hij staat in de kuil (`luifel.kuil`, `vhLuifelH`), en na Amir
  tekent `vhLuifelVoor` een strook van de doek over zijn voeten, met de schaduw van de hof erop; wie beneden langs loopt blijft ervoor. Route: kistje, luifel, springen, straat. Twee keer omlaag zakt erdoor.
- **De kamers.** de winkels met diepte uit `winkelKamers('kofara', ...)` (notities/kamers.md); de deur buiten staat in `VERFHOF.kamers` (`vhDeurBij`, `vhDeurUit`). Bibi Shani is hier
  altijd thuis. `node tools/binnendeur_test.js` kijkt het na. `winkel.dicht`: Duka verkoopt niets, E is een praatje. In een kamer tekent de hof niets.
- **Waslijnen, schaduwen, deur** zijn stukken met een `t` in `VERFHOF.stukken`: `lijn` (`vhLijn`), `slag` (`vhSlag`, volgt de zon), `deur`, `rek`, `luifel`.
- **De achtergrond (`VHA`)** is een vaste indeling uit `bron/achtergrond/`: elk huis zijn soort, hoogte, kleur, ramen en plint, een keer gebakken in de nevel van
  zijn laag en het uitzicht (`vhaBeeld`, `vhaTint`). Een laag schuift trager dan de straat (`par`), en daarom hoort hij bij een venster: de opening tussen twee
  gebouwen (`VHA.vensters`). Staat de camera op `mid`, dan klopt het met de norm. Links van het laatste huis toont een venster alleen de laag `savanne` (rotsreuzen en acacia's), met onder de horizon een verloop van lucht naar zand (anders zie je van het balkon een vlakke lichte balk). `tussen` staat vast aan de straat. Geen paleis.
  Onder de moskee staat in de laag `midden` geen huis; daar sluit een wazige `pleinwand` het gat, anders zie je de nevel als een effen blauw vlak (29-12-2026).
  Vanaf een dak schoven de lagen daar toch uit elkaar. Daarom staan sinds 2-1-2027 (Tom: nergens in de map een leeg stuk) onder de hele laag `ver` twee doorlopende rijen muren (`VHA.wijk`),
  die met die laag meeschuiven. `node tools/kofara_verte_test.js` loopt de straat op elke hoogte af en telt wat er nog van het vlak te zien is (`--kaart toren`, `--stad24`, `--scherm`). Draai hem na elke wijziging aan `VHA`.
  Achter de huizen van `voor` loopt de pleinmuur door tot op de straat, anders zie je in een steeg een leeg vlak.
  Geef een huis dat je door een smalle steeg ziet geen geverfde plint: je ziet dan alleen een kleurvlak dat recht ophoudt op de rand van het huis (2-1-2027, huis op -16,575). Ook de blauwe plint aan de overkant van de hof is weg (`overkant`, huis op 5,45).
- **De grond en de brug (26-12-2026).** De hofvloer en de tweede hof zijn het loopvlak van `design/stad/straat.png`, met dezelfde brokkelrand en
  daaronder de aardlagen (`hof/hof_onder`, laag 9,9, na de gewone ondergrond). De verfvlekken rond de putten zitten in de vloerplaten: schuif je een put,
  maak ze dan opnieuw. De rand van de brug (`brug/brug_band`, laag 11,1) ligt over de brokkelrand van de straat. Onder elke poot van de verftoren en
  onder de rechterkant van de tempel staat een zware pilaar (`hof/pilaar_a1` tot `a3`). Scripts: `bron/scripts/grond_en_brug/` (naslag).
- **Links: de straat van The Dye Yard** (`verfhof.straat: true`). De drie huizen, galerij, trappen en kramen zijn gewone stadsdelen in `STAD_24`. Wat bij een huis
  hoort heeft `huis` en `uit` (Amir rechts van de linkermuur, `vhZet`): kuipen, vaandel, droogrek, vlekken en waslijnen staan in `VERFHOF.straatStukken`
  (`vhStraatTeken`, na de kramen, voor Amir). Tot `VERFHOF.grens` ligt de gewone straat van de stad en vaagt die van de hof uit (`over`); een
  savannestrook met `verf` en `breed` loopt zacht over in klei. `deurV` op een gevel: een dichte deur op de verdieping. De rotsval hangt met
  `aanRots` aan `cliffs`. De huizen staan op de looplijn, zoals in elke stad (`stadVoet`): de stoep ligt al over hun voet. Zet je ze hoger, dan zweven de
  deuren op de galerij en valt de schaduw op de muur. De linker kraam staat half links van de galerij, als opstapje, op elk scherm. `loop` en `zicht` staan in het level zelf. De kooien zijn hier decor en blijven dicht; je kunt erop springen.
- **De trap.** Op de helling volgt `vhVolg` de lijn precies, omhoog en omlaag. De trapwand tekent `vhVoorTeken` na Amir en na de speer.
- **Bediening.** Doorlopen blijft op straat. Omlaag bij de bovenste paal (tik of ingehouden, `keus`) neemt de trap; daar wijst een
  pijltje. Twee keer omlaag bij de goot springt de hof in, ernaast niet (`VERFHOF.goot`, zie "De goot"). Vanuit de hof loop je vanzelf de trap op.
- **Camera.** `vhKijk` en `vhCamKlem`: op straat iets meer toren in beeld, aan de randen stopt het beeld bij het laatste huis.
  Binnen (ook in de kelders) geldt `vhCamKlem` niet: die keek naar de plek van de camera en trok het beeld in de kelder met een sprong naar links (31-12-2026).
- **Licht.** De knop linksboven (`vhKnopZet`, `vhLichtZet`) wisselt dag, avond en nacht. Bij avond en nacht branden de vuurschalen: de vlam staat op de kolen (`VERFHOF.vuur`) en
  `vhSchaalRand` legt de voorrand van de schaal er weer overheen, zodat het vuur erin brandt (2-1-2027). De vuurmand van de haven heeft eigen maten.
- **Laden.** De platen zijn webp (kwaliteit 92, samen 3 MB); de png's van 24 MB staan in `bron/platen/`. Verander je er een, bewaar
  hem dan daar en maak de webp opnieuw. `warmBouw` houdt het laadscherm dicht tot ze binnen zijn (Tom zag op 25-12-2026 een halve hof).
- **De speer.** Hij valt nooit voorbij de rand (`vhSpeerRand`). In een trap staat hij steiler dan de helling (`vhSpeerHelling`), zodat de
  schacht boven de muur uitsteekt; hij schiet daar niet los en is geen opstapje.
- **De grote tempel (01-01-2027).** `verfhof.tempel: 'drie'` zet `VERFHOF` op `VERFHOF_DRIE`: dezelfde hof, met een hoge koepel en een kleine aan elke kant (5,93 bij
  6,76 Amir, was 3,17 bij 4,85). De poort is precies even groot gebleven en staat 0,99 Amir verder naar rechts; de zon, de vuurschalen, de schaduw en de waslijn gaan mee.
  Aan in Stad 24, 26 en 29, in Co-op (`MP_COOP_LEVEL`, en daarmee The Broken Tower) en in The Dye Market (`GLOED_MARKT`), na Toms ja op 01-01-2027. Het Duel heeft het veld niet:
  daar gaat de hof nooit open. De kruik (16,6) en de vrouw (15,65) op de brug staan rechts van de tempel. De plaat komt uit bestaande art,
  zonder Grok: `python3 design/stad/verfhof/bron/scripts/tempel_drie.py`, dat ook de maten print.
- **Afwijkingen van het normbeeld:** de vloer van de hof, de brugrand, de zware pilaren en de plek van de putten (besluit van 26-12-2026); de lucht is de gewone blauwe dag van het spel (dieper van kleur), de verte schuift, de doeken bewegen en er is een
  rimpel op de verf. Er lopen mensen rond en er staat een wacht bij de poort; die staan niet op de norm.

Dezelfde hof is ook het marktplein van The Ember Road (`GLOED_MARKT`, `verfhof.markt: true`, zie `notities/episodes.md`): met een vast licht
(`verfhof.licht`), een open luik en Kivuli in de kelder. Een wijziging aan `VERFHOF` of `VKELDER` zie je dus op twee plekken.

**De vloer boven de straat:** `vloerBij` heeft voor een level met `verfhof` een eigen tak. Die vraagt na de straat, de trap en de
hofvloer ook `stadVloerBij` (galerij, daken) en `dkVloerBij` (kooien). Zonder dat zakten de vijanden uit de deuren boven meteen naar de
straat, en leek het of ze alleen beneden binnenkwamen (26-12-2026). Test: `node tools/kofara_deuren_test.js`.

## Groot Kofara (Stad 26, proef)

De speelbare versie is de Co-op-map The Broken Tower (`MP_TOREN_LEVEL`, zie "Kofara, the Broken Tower" in `notities/multiplayer.md`). Die
neemt de gevel, galerij, kraam en props links over uit `STAD_26`: wat je hier verplaatst, verschuift daar mee.

`STAD_26` is Stad 24 met links een deel erbij, zonder vijanden (Tom, 27-12-2026). Met het extra deel is het een grote map met
dezelfde start als klein Kofara. Later kan een potje klein beginnen en links opengaan, zoals de hof bij de winkel.

**Klein is gelijk aan groot (Tom, 29-12-2026).** Klein Kofara (`PVP_LEVEL`, en daarmee `MP_COOP_LEVEL`) is links van de stad precies hetzelfde stuk
als groot Kofara, gesneden op de rotsgrens. Het decor (rotshol, kale boom) wordt uit `STAD_26.props` gehaald: alles wat aan het linkerhuis hangt en geen
`grens` heeft. Verplaats je daar iets, dan verschuift het op alle maps mee. Ook `propSchaduw`, `rotslaag` en de vogels (`koereiger: 'kofaraKlein'`) zijn gelijk.
`MP_TOREN_LEVEL` is een kopie van klein en haalt de `rotsgrens` er weer af. `tools/kofara_maat_test.js` vergelijkt de twee.

- **De rotsgrens** (`RGRENS`, `level.rotsgrens: {huis, uit, dicht}`): `uit` is -3,5 Amir vanaf het linkerhuis, precies `huisMarge` van klein
  Kofara. `rgX` geeft de grens of -Infinity, en `endWall`, `vhStap`, `vhSpeerRand` en `vhCamKlem` vragen hem op. `rgZet` zet hem open of
  dicht; wie links staat komt rechts van de rotsen te staan, met zijn speer. Props met `grens: 'dicht'` of `'open'` zie je alleen dan.
- **Van rechts naar links:** het rotshol (`rotshol`, waar in Co-op de dieren van links uit komen), de grens, een kale boom, de toren met een galerij
  en links een kraam als opstap, de grote kale boom met het skelet, en de rotswand met `grotmond`. Zie "Het nieuwe linkerdeel" hieronder.
- **De ruine** had een witte waas langs zijn rechte pilaar; `tools/ruine_rand.py` haalt die weg.
- **Nog te doen voor Co-op:** de map Small en Large in de lobby, deuren en galerij in `MPC_DEUREN`, dieren uit het hol en de grot, tonplekken,
  een start voor de vierde speler, en de stand die opengaat tijdens het potje.

- **Op een telefoon is het een lichte kaart om alleen in rond te lopen** (`TEL_LICHT`, `telLicht`; Tom, 27-12-2026): geen bewoners, wacht,
  dieren in de kooien, kamers of kelder, want hun animaties waren het grootste deel van het laden (3017 bestanden en 87 MB werden er 503 en
  32 MB, gemeten na het menu). Het beeld staat meteen in de lichte stand (`telLichtNu` in `dprCap`), City tests zet deze kaart klaar en Play
  begint zonder keuzescherm. Op een laptop is niets veranderd. Test: `node tools/kofara_tel_test.js`.

Test: `node tools/kofara_groot_test.js` (ruim een halve minuut, `--shots map` voor beelden).

Controleren: `node tools/verfhof_test.js` (ruim een minuut), en `foto <map>` erachter voor schermbeelden.

### De kelder achter het luik (`VKELDER`, namen met `vhk`)

- **Een eigen ruimte.** In `level.binnen` staat een strook met `vhk: true`, ver weg op `verfhof.kelder`; `vhkZet` rekent zijn randen, plafond
  (twee onzichtbare `zwevers`) en fakkels uit de schaal. De vloer is hoogte 0, `vhkGrond` geeft rechts de trap omhoog. x en y zijn Amir op
  dezelfde assen als de hof (`vhkX`, `vhkA`); alle maten komen uit `design/stad/verfhof/kelder/plaatsing.json`.
- **Het luik.** `vhkBegin` trekt bij elk nieuw begin een knikkerzak: Kivuli, Jeradi, allebei of niemand (`vhkWie`). Is er iemand, dan staat
  het luik open. Is hij dicht, dan duw je hem met E zelf open (`verfluik`), daarna gaat E naar binnen. Bovenaan de trap brengt E je terug.
- **Kivuli en Jeradi** staan er met hun idle en hun naam, E is een praatje (`vhkPraat`). Ze verkopen hier nog niets.
- **Een los hok (Tom, 26-12-2026).** Van de hof erboven en de grond eromheen zie je niets; de zoom is die van buiten. De kamer vult het scherm: boven de
  balk staat donker metselwerk met een tweede balk en doeken die te drogen hangen, de schacht loopt door tot boven het beeld en de vloer tot eronder
  (stukken met `l: 0` en `v: 1`, die laatste op zijn kop zodat de stenen aansluiten). Hoe donker: `VKELDER.donker`. Naar binnen en buiten gaat door zwart (`BINNEN.fade`).
- **Tekenen.** `vhkTeken` legt de gebakken kelder neer (`vhkBak`: alle stukken met schaduw en licht, een keer per schaal en licht, van `boven` tot `onder`;
  de trapwand heeft een eigen, klein vel). De verf, de lichtbundel en de fakkels bewegen erover. De trapwand komt na Amir (`vhkVoor`). `drawLichtlaag`
  slaat de kelder over: hij heeft zijn eigen licht. 's Nachts is de bundel zwak en blauw.
- **Camera.** Het beeld staat stil in de hoogte (`VKELDER.kijk`) en stopt links en rechts bij de buitenkant van de muren (`binnenCamKlem`).

### De nieuwe kelder (`VHN`, namen met `vhn`; in Kofara, The Broken Tower, The Dye Market en Stad 29)

- **Alleen met `verfhof.nieuweKelder`** (`vhnLv`). De kamer, de trap, de plekken en de camera zijn die van `VKELDER`; het beeld, het licht en de mensen zijn van `VHN`. Sinds
  1-1-2027 staat die vlag op `MP_COOP_LEVEL`, `MP_TOREN_LEVEL` en `GLOED_MARKT`; alleen Stad 24 en 26 houden de oude kelder. `vhnProef()` is Stad 29 (alles speelt daar altijd),
  `vhnVerhaal()` is overal waar het verhaal speelt (Stad 29, of een winkelbezoek met een plan, `vhb`).
- **Het beeld** bestaat uit gebakken lagen in `design/stad/verfhof/kelder/nieuw/` (achterwand, vloer, achter, voor, zij, tafel, lamp). Schaduw en licht van de kamer zitten in de
  plaat; de zijkanten van de nissen (`zij`) schuiven mee met de camera. Verfstralen, druppels, vlam en lamp bewegen in de code. Geen wind (`drawWind`).
- **Licht op personen** (`vhnTint`, `vhnBronnen`, `vhnSchaduw`): elk beeld opnieuw per plek, uit de fakkel, de lamp en het daglicht op de trap. Wie lichte kleren draagt (Jalusi)
  heeft een lagere ondergrens, anders licht hij op in het donker. De schaduw valt van het licht af.
- **De fakkel in de hoek** (`VHN.hoek`, `vhfAan`, `vhfTeken`): links van de traliedeur, uit tot iemand E drukt, en dan aan tot het winkelbezoek voorbij is (`vhbUit`). `vhnS.hoek` telt de seconden
  sinds het aansteken, -1 is uit. Uit is hij `fakkel_uit.webp`; aan is hij een gewone fakkel in `level.fakkels` (met `sinds`), ligt `achter_fakkel.webp` over de hoek en telt hij mee in `vhnBij`.
  Online gaat het als `vhf`, en wie later in komt krijgt het via `vhbNetUit`. Bakken: `bouw_spel` met F2=1.80, `bouw_zicht`, dan `fakkel_hoek.py`. Kan alleen zolang er een bezoek is, en in Stad 29.
- **Boven de plaat** (`vhnBoven`): plafond, schacht en daglicht lopen gespiegeld door boven de bovenrand van `achter`; met een beeld van 1536 breed zie je daar 0,45 Amir van.
- **Kivuli uit de poort** (`VHP`, `vhpStart()`, 31-12-2026, proef): een heel, heel zeldzame gebeurtenis, in het echte spel 1 op 50 winkelbezoeken (zie "Wie is waar"). Hij is er net uit: het hek gaat in een vloeiende beweging dicht (`vhpHek`, na `klap` s, `gang` is hoe sterk hij versnelt), met een schok, een harde klap en het stof van de andere poorten (`banStofWolk`). Zolang je dan in de kelder bent speelt zijn eigen muziek, want er is niemand anders (`vhpMuziek` in `kivMuzStap`). Hij loopt met zijn rug naar je toe het donkere stuk in (`vhpPlan`, `vhpKiv`) en zegt niets: je spreekt hem zelf aan. E geeft `praatKeusOpen`: "Ask about the falling gate" of de winkel (die verkoopt nog niets). Het gesprek (`vhpGesprek`, `P.fase`): hij kijkt je aan en zegt niets, en je kiest "Repeat yourself" (Amir vraagt het nog een keer, en hij zegt het) of "Leave it" (hij telt alleen, tegen je rug, als je wegloopt of de winkel dicht is). Naar de poort vragen kan alleen wie het hek nog zag zakken (`P.gezien`, per speler); de klok loopt door als er niemand is, dus wie later komt valt midden in de scene. Lus van `weg`: beeld 0 tot en met 36, want 72 naar 0 is een sprong. Hoe vaak: `vhpBezoek` trekt bij elk bezoek aan de nieuwe kelder (ook het begin van Stad 29) uit een knikkerzak van `VHP.eens` (50), bewaard in localStorage, met minstens `VHP.min` (15) bezoeken ertussen. In Stad 29 staat een knop "Show Kivuli at the gate" (`vhpKnopZet`). Online trekt de host en krijgen de anderen `vhp` (een gast meldt zijn binnenkomst met `vhpin`); de nieuwe kelder staat nog niet in Co-op, dus dat draait alleen in `mptest.js --dc --deel poort`. De platen `poort_leeg` en `poort_hek` maakt `bron/scripts/poort_los.py`.
  **Zijn winkel** (`vhpWinkel`, `vhpWinkelStap`): Open shop doet zijn gewone mantel open (`KM`), ook buiten Co-op (`kiv.poort`). De voorraad komt uit `kivVoorraad` en blijft
  zijn hele bezoek gelijk (`P.waar`); hij verkoopt je een ding. `kiv` staat alleen aan zolang de mantel open is of dichtgaat. In Stad 29 is er geen goud, dus alles kost 0.
  In het echte spel is het zijn gewone winkel: de echte `kiv` met `kiv.poort` (en `kiv.mantel` zolang hij open is), met de voorraad van de host.
- **Aan tafel** (`vhnTafel`, `VHN.jalusi.tafel` en `rommel`, 2-1-2027): Jalusi ademt rustig, en om de beurt bekijkt hij een steen (`steen`), lacht hij (`lach`, de set `buit`), keurt hij een munt tegen
  het licht (`keur`) en schikt hij zijn spullen (`schik`). Alles begint en eindigt op `buit` 0. Wat hij doet volgt uit de klok van het bezoek, dus samen ziet iedereen hetzelfde, en het
  past altijd in de tijd voor hij wegloopt. Zijn naam hangt hoger als zijn hand omhoog gaat (`naam`). De beelden zijn bijgesneden (220 bij 400) om geheugen te sparen.
- **De rondes** (`vhnPlan` legt ze een keer vast, `vhnStap` speelt ze af), om en om. Oneven: hij pakt zijn schaal, koopt iets van Kivuli (die gooit de munt op en wuift hem weg),
  probeert het bij Jeradi en loopt terug. Even (`vhnPlan(true)`, `VHN.jalusi.uit`): hij pakt zijn schaal, kijkt om zich heen, loopt de trap op en het beeld uit, blijft 11 s weg en komt terug.
  Boven in de hof verschijnt hij dan niet. Voor de eerste ronde 9 s, daarna 22 tot 40 s aan tafel (`VHN.rust`). Zolang iemand in gesprek is (`vhnBezig`) kan Amir niet met hem praten.
- **De rat** (`vhnRat`): zeven routes, ook vooraan langs en door het valhek; achter het hek zie je alleen oogjes.
- **Stemmen** staan in `sounds/kelder/`, de volle opnames in `bron/` daarnaast. Het laatste wolkje van Jalusi ("...aren't we?") is klein en trilt.
- **Schoen.** In `enemies/jasusi/loop` is de achterste schoen in zeven beelden grijsgroen; `loop_kelder/` heeft die beelden hersteld en wordt alleen hier gebruikt.
- **Bouwen.** Scripts in `design/stad/verfhof/kelder/nieuw/bron/scripts/`: `pas5`, `negen_knip2`, `beeldje`, `bouw_spel` (LG=laag_k1 KORT=1 HEK=1 DONKER=1 NEGEN=1 PLUS=1 TACHTER=1, en nog eens met GEENHEK=1 LG=laag_k2), `bouw_zicht` (LG
  en UIT), en `poort_breed` (maakt `poort_leeg` en `poort_hek` uit die twee). KORT haalt acht rijen baksteen uit de zuilen: de poort is laag en breed (Tom, 31-12-2026). De maten in de code: `VHP.boog`, `leeg`, `hek`, `open`, `VHN.fakkel`. De paden erin zijn die van de werkplek van toen. Test: `node tools/kelder_kofara_test.js`.

### Het nieuwe linkerdeel (gebouwd op 27-12-2026)

Gekozen in mockups en op de proefpagina "Indeling Kofara". Maten in Amir; ze staan in de props van `STAD_26` als `huis` en `uit`.
Alle platen: `python3 tools/kofara_links_bak.py` (de holen en `design/stad/kofara/`, `PROPS` met `kof_`).

- **De toren** is een eenzame, verlaten plek: vier hoog, rechts een afgebroken zijmuur met laag, uitgezakt puin in de leemkleur van de muur tegen zijn voet (`kof_puin_muur`, `tools/puin_muur.py`; niet voor de kale boom), links een takel met mand boven de kraam met ernaast een kapot karrenwiel (`kof_wiel`, `tools/kofara_wiel.py`; props komen voor de kraam, dus zet er niets achter), een takkenbos,
  een kruik en droog gras. Geen tweede ruine op de achtergrond en geen groene boom ernaast.
- **Links van het linkerhuis:** rotshol 2,65; rotsen waar Amir stopt 3,5; beeldgrens van klein Kofara 3,4; kale boom 4,56; toren 6,8.
  De beeldgrens is `RGRENS.zicht` (-0,1). De rotsversperring zelf valt daardoor buiten beeld en Amir staat bij de grens tegen de beeldrand.
  Dat is de bedoeling (Tom, 27-12-2026): je hoeft niet te zien wat hem daar tegenhoudt.
- **Links van de toren:** de grote kale boom op 3,5 (4,59 hoog) en de rotswand met de grot op 6,8, met zijn doorns en stenen mee.
- **Het rotshol** is half groen, half droog gras, met een struik deels voor de opening. Erin een donker gangetje met botten. De grot links
  heeft hetzelfde soort binnenkant.
- **Later:** kraaien in de grote boom.

**Wat hangt en zwaait (`ZWAAI`, `zwaaiTeken`).** Het skelet hangt met een touw om zijn nek aan de linkerkant van de grote boom, voor de takken, met zijn
rug naar de stad en zo lang als Amir. De mand van de takel gebruikt hetzelfde. Een prop met `zwaai` in `PROPS` en `hoog` in het level (de bovenkant, in
Amir boven de grond) draait om het midden van zijn bovenkant. Met zo weinig mogelijk last van lag (Tom, 27-12-2026):

- Een plaatje, touw en skelet samen. Per beeld een `drawImage` en een sinus; geen losse botten, geen sheet, en de kleur zit in de webp.
- De wind is die van het spel: `gordijnWind` met de klok `stadNu`. De hoek volgt uit de tijd, niet uit het aantal beelden, dus hij schokt niet.
- Buiten beeld wordt niets getekend. Op het Chromebook-profiel en op de telefoon hangt hij stil. Niets over het netwerk.

**Licht en diepte.**

- **Schaduw onder los decor** (`PROPSCH`, `propSchTeken`, alleen met `propSchaduw: true` in het level): de contactschaduw van `VOETSCH`, en een dode boom
  legt zijn hele vorm als slagschaduw op de grond, naar links want de zon staat rechtsboven. Per plaat een keer gebakken.
- **Een rotslaag dichterbij** (`VHA.rotsen`, `par` 0,76): tafelrotsen, kopjes en acacia's tussen de rotsreuzen en de straat. Met `rotslaag` (alle maps van
  Kofara) of een open rotsgrens; Stad 24 laadt hem niet.

De witte vogel heeft hier zeven plekken (`KOE.plek.kofara`), zie `notities/koereiger.md`.

Iets kunnen doen met het skelet staat als idee op het tabblad Ideeën van de Sheet "Amir testers log" (rij 16).

**Beoordeling van het ontwerp** (Claude, 27-12-2026, op de mockups, dus voor het bouwen van schaduw, rotslaag, skelet en vogels, met de categorieen van `stad-verbeteren.md`; vechten is een schatting):

| categorie | nu | wat het meeste helpt |
| --- | --- | --- |
| Sfeer en stijl | 8,5 | de overgang van rode aarde naar de straat zachter |
| Detail en variatie | 8 | iets kleins op de kale grond tussen de toren en de grote boom |
| Licht en diepte | 6,5 | schaduw onder boom en toren, en een rotslaag dichterbij |
| Leven | 5 | het zwaaiende skelet en kraaien die opvliegen |
| Speelruimte en verticaliteit | 6,5 | een tweede plek om op te springen, links van de toren |
| Gevechten | 6 | twee holen waar dieren uit komen, en een test met vier spelers |
| **Totaal** | **ongeveer 7** | met deze stappen ongeveer 8 |

### Wie is waar (`VHB`, namen met `vhb`; 1-1-2027)

- **Het plan.** De lobby bepaalt of Kivuli en Jeradi komen (zoals altijd). Daarna kiest de host met `vhbBesluit` uit een knikkerzak per geval (beiden, alleen Kivuli, alleen Jeradi,
  niemand) waar Jeradi en Jalusi zijn: `{k, j, l, w, p, r}` in `pvp.coop.winkelVh`, mee met `winkel` en het terugkomen (`wk.vh`, met de klok). Jeradi: `kelder` of `hof`.
  Jalusi: `kelder`, `hof`, `straat` of `winkel` (`w`: duka of shani). Per 24 bezoeken: alle drie kelder 2, Kivuli kelder met Jeradi en Jalusi in de hof 2, Kivuli met Jalusi 1, Kivuli alleen
  1, Jeradi met Jalusi in de hof 3, Jeradi alleen in de hof 3, samen in de kelder 3, Jeradi alleen in de kelder 3, Jalusi op straat 2, in een winkel 1, niemand 3.
- **De poort** (`vhbPoort`, `p`): 1 op 50 winkelbezoeken, schuift door naar het volgende bezoek van Kivuli. Jeradi en Jalusi zijn dan nooit in de kelder.
- **Jalusi** boven is een gewone dadelverkoper (`jasusis`, `jal: true`) met een eigen gebied (`vhbJalusi`); in de kelder speelt `vhnPlan` de ronde, met alleen de gesprekken van wie er is.
  De eerste speler die de kelder in komt zet de klok aan voor iedereen (`vhbBinnen`, `vhpin`, `vhb`). Koop je net bij Kivuli of Jeradi, dan zwijgt zijn gesprek (`vhbStil`).
- **Jeradi** in de hof is plek `vh`: hij fluistert om en om tegen Jalusi, de waterdraagster en de man met de zak. Die laatste komt daarvoor van de brug (`drpWilBeneden`, `drp.ben`): meteen
  als niemand hem ziet, anders over de trap. In de kelder is Jeradi plek `dc`; hij drentelt alleen als Jalusi er niet is.
- **The Dye Market** heeft altijd beide verkopers: Jeradi in de hof, Kivuli in de kelder, en om de andere keer Jalusi bij hem.
- **Testen:** `VHB.vast = {j, l, w, p}` zet het plan vast. `node tools/kelder_coop_test.js [zak|kelder|fakkel|hof|boven|poort] [map] [--toren]` alleen, `node tools/mptest.js --dc --spelers 2 --deel plan` (of
  `poort`) samen.

## De hof aan The Dye Yard (Co-op Survival en het Duel)

- **Het beeld van de straat** (`PVP_LEVEL`, en `MP_COOP_LEVEL` als kopie) is dat van Stad 24: savanne, kuipen, waslijnen, `VHA`-achtergrond en de twee kooien. De
  huizen, kramen en deuren van het gevecht staan waar ze stonden. In het Duel laden de platen van de hof niet en blijven de kooien dicht.
- **`verfhof.wand: true`: de hof hangt aan de rechtergrens** (`cliffAt().wall`), met de grens op `VERFHOF.grens` (-3,2 Amir). `vhAnker` rekent `verfhof.x` uit
  de grens uit, dus op elk scherm klopt de straat. Dicht tekent `vhTeken` alleen de straat. `vhOpenZet(true)` zet de grens aan het eind van de hof.
- **The Dye Court is de Water Court van deze map.** `wcKaart()` is ook hier waar, `dcKaart()` alleen hier. Bord, grens, Ready bij de stadswacht en teruglopen zijn
  dezelfde functies (`wcOpen`, `wcKlem`, `wcE`, `wcDicht`); de plekken komen uit `wcP()` (`DC`, in Amir van de hof), de woorden uit `wcT()`.
  De wacht zegt hier alleen zijn begroeting en "niet klaar" hardop: de andere zinnen noemen Ishmul.
- **Verkopers.** Duka achter de hofdeur (met zijn geheim en de achterkamer, zoals op Ishmul, `winkelKamers`), een trap naar boven, Bibi Shani altijd in de verftoren (`shaniKaart` 'dye', plek 'huis'), Kivuli (`kivKelderStart`, `kiv.tempel === 'kelder'`)
  in de kelder, Jeradi in de kelder (plek 'dc') of in de hof (plek 'vh'), zie "Wie is waar". Is een van de twee er, dan staat het luik open (`vhkStap`).
- **Online** heeft elk scherm een andere maat Amir. Zolang de hof open is sturen spelers hun plek in Amir (`vhNetStand`, `vhNetUit`, `vhNetIn`). Een losse speer in
  de hof kan op een ander scherm een klein stukje verschillen.
- **De kooien** (`dierkooien` met `vul: true`, `DKOOI.vul`). `dyeSpawn` stuurt dieren even vaak links (uit het rotshol, `mpcHolX('hol')`; staat er een speler binnen 1,6 Amir voor, dan uit een kooi) als rechts (een kooi), uit een knikkerzak. Fasen:
  dicht, open, leeg, `vul` (deurtje dicht, een nieuw beest uit het donker). Zit het verkeerde beest erin, dan ruilt het in 0,7 s in het donker (`wissel`).
  Zijn beide kooien bezig, dan wacht het dier in `pvp.coop.kooiRij`; het telt al mee (`mpcLevend`). De host kiest; `rkooi` en `rvul` vertellen het de gasten.
- **De verfkuipen** komen uit `bron/scripts/kuipen.py`: de verf ligt binnen de opening van het bekken, een stuk onder de rand (Tom, 26-12-2026).
- **Testen:** `node tools/mptest.js --dc --spelers 2 --kaart dye --deel kooien` (of `hof`).

## De goot van Kofara (27-12-2026)

`VERFHOF.goot`, `vhBijGoot`, `vhGootStap`, `vhGootTeken`, `vhStraalTeken`, `vhGootPijl`

De enige plek waar je van de brug de hof in springt: x 6,1, links van de verftoren. Vanuit de hof loop je de trap op, dus er is er maar een.
- **Alleen daar.** `doorvalStart` geeft bij `verfbrug` niets als Amir verder dan `goot.vang` van het midden staat. De luifel en de trappen zijn gelijk gebleven.
  Hetzelfde geldt op het marktplein van The Ember Road, want dat is dezelfde hof.
- **De pijl** is die van The Raid (`raidPijlVorm`), omlaag, met `2x` ernaast omdat een keer omlaag niets doet, in de kleur van Ndarakwe en na het licht getekend (`PIJL_NA`). Hij komt op binnen `pijl.bij` Amir, alleen op straat, en blijft altijd terugkomen (keuze van Claude).
- **Platen**, los van elkaar zodat Tom ze ook ergens anders kan zetten: `brug/goot`, `aankleding/spuwer` (droog) en `aankleding/spoelvaas`. Hun zachte schaduw zit erin. De maten in
  `stukken` zijn die van de plaat met schaduw. Opnieuw maken: `python3 design/stad/verfhof/bron/scripts/goot/goot.py` (dit script draait gewoon in de repo).
- **Water** is code, heel weinig want Kofara is droog: een dun straaltje uit de tuit van de vaas, natte vegen in de geul en om de paar tellen een druppel.
- **Droogpalen**: ze eindigen achter de borstwering. Hun voet stak eronder uit, dat zag Tom in het spel.
- **Stijl**: een voorwerp hier zit tussen de geschilderde muren en Amir in: mat, geen glans, een dun donker randje. Les over de referenties: `notities/art-stijl.md`.

## De opdracht van Tom

- **Een testlevel waar je vrij kunt rondlopen en bewegen.** Toestemming gegeven op 25-12-2026 (regel 3). Een eigen level in de
  reeks `STAD_` (het volgende vrije nummer), geen vijanden, geen einde. The Dye Yard zelf (`PVP_LEVEL`, `MP_COOP_LEVEL`) blijft
  zoals hij is; aankoppelen komt later, als Tom het goed vindt.
- Zo moet het eruitzien: `design/stad/verfhof/proef/hele_plaatje.jpg`. Van dichtbij: `trap_dichtbij.jpg`, `deur_dichtbij.jpg` en
  `luik_dichtbij.jpg`. In het licht van dag, avond en nacht: `dag_avond_nacht_in_level.jpg` (daar staat de hof als een plaat in
  het level, alleen om het licht te beoordelen).

## Wat er klaarstaat

Alles in `design/stad/verfhof/`, onverkleind, egaal belicht, op 324 px per Amir (de verftoren op 286, dus op 120%).

| map of bestand | wat |
| --- | --- |
| `plaatsing.json` | **de bron voor elke plek en maat**, in Amir, met de laag erbij |
| `verftoren.webp`, `tempel.webp`, `tempel_drie.webp` | de gebouwen op de brug, zonder aankleding (`tempel_drie`: 260 px per Amir) |
| `tempeldeuren/` | drie deuren op hetzelfde kader (zon, legende, oog), elk met kozijn, bewegende delen en een losse gloed |
| `aankleding/` | verfdoeken, doekstok, droogrek (vol, leeg, losse doeken), tempelzon, vuurschaal, twee voetschaduwen |
| `brug/` | bogen, de tweede hof erachter (dag en nacht), straat, balken, borstwering, schaduw onder de brug |
| `hof/` | vloer, voorrand, muren, deurblok, deur (dicht, open, los blad), luikblok, luik, de twee trapwanden |
| `putten/` | rand (gewoon, met okervlekken), vijf kleuren verf op hetzelfde kader, schaduw |
| `proef/`, `bron/` | voorbeelden, Grok-bronnen, scripts en het kelderontwerp; die gaan niet mee offline |

Uit het spel zelf, dus niet nieuw: de huizen aan de rand, de verte, de gewone straat naast de hof, de ondergrond
(`design/stad/straat_onder.png`) en de vlammen (`design/fakkel/`).

## `plaatsing.json` lezen

- Alles in Amir. `x` loopt van links naar rechts, `y` is 0 aan de achterkant van de straat en omlaag is plus. `b` en `h` zijn de
  maat waarop je tekent. Het geheel is 18,4 Amir breed.
- Teken van lage naar hoge `laag`. **Amir en iedereen die loopt komen na laag 16 en voor laag 20**; laag 20 zijn de trapwanden.
- `herhaal`: een strook van `x` tot `tot`, stukken van `b` breed, om en om (`_a`, `_b`). Met `fase` begint het patroon daar en
  wordt het op `x` afgeknipt.
- `open` en `blad` bij de hofdeur, `nacht` bij de achterhof: andere platen voor dezelfde plek.
- De tempeldeur in de lijst is de zon. Tom kiest later, dus maak de soort een veld van het level (`zon`, `legende`, `oog`).
- `looplijn`: waar de voeten staan. De straat op 0,21, de hof op 2,148, en de linker trap als punten `[x, y]`. De rechter trap is
  het spiegelbeeld (`breedte - x`).

## De trap: geen treden, een muur ervoor

Besluit van Tom: je ziet geen treden. Een schuine zijmuur staat voor Amir, zijn voeten vallen erachter weg en zo lijkt het een trap.
Dat is hetzelfde als de stenen boogbrug van de Water Court: kijk naar `BOOG`, `boogPlats` en `boogTeken` (na Amir getekend, vanuit
`waterVoorTeken`; de looplijn als smalle opstapjes met `stap`, zodat je er zonder sprong over loopt; `opstapBij` en `keienTeken`
kennen de brug).

Verschil met de boogbrug: deze trap is steiler. De looplijn ligt daarom op de helling 0,17 Amir onder de bovenkant van de muur,
anders steekt de voorste voet erover. Bovenaan sluit hij aan op de straat, onderaan op de hof. Zo ziet dat eruit:
`proef/looplijn_trap.jpg`. Ook schaduw, stof en een speer die op de trap valt horen achter de trapwand.

## Wat nog dicht is

De tempeldeur, en in de kelder het valhek, de traliedeur en de zegelhoek (x 1,75). Wat ze opent en wat erachter zit is nog aan Tom.

## De grond onder de vloer en de zwarte voorgrond

Besluit van Tom (26-12-2026): "je ziet echt een bak bruin onder de vloer", en "als het zwart de voorgrond is moet het ook over de trap heen gaan".
- **Aarde** (laag 10, `hof/aarde_links`, `aarde_rechts`, `aarde_onder`): een begraven poort met hek links, een oude voorraadkamer rechts,
  funderingen onder de pilaren en verf die uit de putten sijpelt. Dieper zakt alles weg in het donker. De poort is alleen versiering.
- **Voorgrond** (`VHV`, `vhVoorgrond`, na de trapwanden): zwarte silhouetten die `par` sneller schuiven dan de grond. Naast en voor de
  trappen mogen ze hoog, waar je loopt blijven ze onder de looplijn of raken ze hooguit de voeten.
- **Trapmuren**: naar de grond toe donkerder (in de plaat gebakken), links twee doeken (`t: 'doek'`), rechts een versleten zigzagband.
- **De overkant** (`VHA`, open venster): een echte straat met stenen rand in plaats van een effen strook, en een pleinmuur achter de huizen.
- Opnieuw maken: `bron/scripts/afwerking/afwerking.py` (alles uit bestaande art, geen Grok).

## Originelen van Grok

De negen originelen staan in `bron/<stuk>_grok_<id>.jpg`. De platen zijn op 25-12-2026 uit schermopnames geknipt en misten daardoor
40 tot 50% van het fijnste detail. Op 26-12-2026 is dat teruggezet uit de originelen (`bron/scripts/originelen/detail.py`) in 25 platen:
tempeldeuren, doeken 1 tot 5, droogrek, tempelzon, vuurschaal en putten; vorm, rand en kleur bleven gelijk. Niet gedaan: verftoren en
tempel (de leem komt uit het spel), `put_rand_oker` en `verfdoek_6` (geen betrouwbare koppeling). Knip nieuwe stukken altijd uit het origineel.

## De sfeer van de hof (VHS)

Sinds 26-12-2026, na "ik wil een 9 voor 1 van de categorieen" (gekozen: sfeer). Alles staat bij `VHS` in index.html:
- Licht: `hof/licht_schaduw` (schaduw onder de brug, het hele vak), `hof/licht_zon` en `hof/licht_baan` (zon door de bogen, alleen links,
  `zonVak`). Achter Amir op volle kracht (`vhSfeerAchter`), dun over hem heen (`vhSfeerVoor`), zodat hij in en uit het licht loopt.
  Kracht per uitzicht: `schaduw` en `zon` (dag, avond, nacht). De verf in de putten is uit de schaduw gehouden, anders wordt hij zwart.
- Vijf fakkels (`fakkels`): drie op de muur van de hof, twee kleine op de achtermuur van de tweede hof. 's Nachts geven de drie licht op Amir.
- Damp boven de putten, twee druipende doeken boven put 3, stof in de zon.
- In Soepel (`beeldSoepel`) vervalt de laag over Amir heen en is er half zoveel damp. De lichtplaten kosten het meeste tekenwerk.
- Schuif je een boog, put of fakkel, draai dan `bron/scripts/sfeer/sfeer.py` opnieuw (naslag, paden aanpassen).
- De dagplaat van `brug/achterhof` heeft geen schaduwstrook van de brug meer (`hofgrond2.py`): de zon staat achter de brug.

## Besluiten van Tom over het beeld

- Straat: de gewone straat loopt gewoon door over de brug, geen eigen brugvloer. Diep genoeg voor alle animaties.
- Brug: een gemetselde brug met lage kantelen en balkkoppen. De houten galerij past hier niet.
- De hof heeft dezelfde grond als de straat, geen tegels (26-12-2026: "helemaal niet dezelfde grond stijl als we normaal hanteren").
- De brug moet dik genoeg ogen voor wat erop staat: stenen rand met balkkoppen, en een zware pilaar recht onder elke poot van de toren
  (26-12-2026: "nu lijkt het gebouw op een hele dunne vloer te staan"). De rand loopt in een lijn door, de pilaren steken er niet doorheen.
- Pilaren: rond en van leem. Een houten kop werkt niet.
- Gebouwen, bogen en muren hebben de leem van de bestaande huizen (`design/stad/gevel.png`). Grok maakt leem te glad; komt er
  een stuk bij, leg er dan de leem van het spel overheen.
- Vijf putten op een rij: vier indigo, een oker, met een paar vage verfvlekken eromheen. Rustig houden.
- Nog open: welke tempeldeur, en wat hem opent.
