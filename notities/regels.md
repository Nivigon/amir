# De regels, volledig

De korte versie staat in `CLAUDE.md`. Hier staat elke regel met zijn uitzonderingen, codenamen en
de reden. Bij twijfel geldt deze tekst.


**1. Levels van een echte episode blijven met rust.** Nu is er geen bevroren episode meer: De Valse Koning,
Oaktown, De Belegerde Stad, De Gouden Poort, De Rivierstad en The Roofs of Kumbasa zijn op verzoek weggehaald, en
The Clay City (`KLEI_1` tot en met `KLEI_7`) staat tussenin (geen proefstuk, wel aanpassen als de opdracht erom vraagt). Wijst de opdrachtgever
weer een episode als bevroren aan, dan geldt het volgende daarvoor. De Episode Test levels (`TEST_1` en verder) de episode Baboon tests (`BAB_1` en verder), de episode Murghtaan (`MUR_1` en verder), de Elite tests (`REI_1` en verder, `REINA_1` en verder) en de episode Test levels stad (`STAD_1` en verder) vallen niet onder deze regel: ze zijn er
juist om aan te rommelen. De leveldefinities van een echte episode zijn bevroren: er komt geen nieuwe vijand, prop, tip, potion of aangepast
getal in, ook niet even om iets te laten zien. Alleen als de opdracht een level bij naam noemt
("zet dit in level 6") mag dat ene level veranderen. Twijfel je of iets eronder valt, dan valt
het eronder: vraag het.

**2. Nieuw werk laat je Tom proberen in een testlevel, niet meer in de sandbox** (29-12-2026, zijn
woorden: "geen sandboxes meer, ik wil testen in test levels"). Hieronder hoe het tot dan toe ging; de
bestaande knoppen mogen blijven. Een nieuwe vijand, prop of mechaniek kreeg
knoppen in de sandbox, zodat het zonder level uit te proberen is. Dat is ook hoe de
speerworp erin kwam: knoppen onder "Speerworp", geen enkel bestaand level aangepast.

**3. Een nieuw testlevel alleen na toestemming.** Vraag het eerst, per geval. Mag
het, dan ontwerp je het level zelf: lengte, uitzicht, tegenstanders en opbouw zijn
aan jou, en je legt achteraf uit wat je gekozen hebt.

**4. Sluit aan op wat er is.** Er is al een laadsysteem, een decorregister, een
tekenlaag en een sandbox. Gebruik die in plaats van er een tweede naast te zetten.

**5. Nederlands achter de schermen, Engels in het spel, en geen em-dashes.** Code, commentaar,
notities, commits en pull requests zijn Nederlands. Wat de speler leest is Engels: een nieuwe tekst
in het spel (een melding, een scherm, een knop, het levelrapport, "Double Kill") schrijf je in het
Engels, zoals de talents al heten. De menu's en de tips voor beginners (The Back Streets, The First Knot, de gids) kan de speler ook in het
Nederlands zetten (`TAAL`): schrijf een nieuwe menuknop of zo'n tip in het Engels en zet het Nederlands erbij in `TAAL_NL`,
zie `notities/taal.md`. Andere teksten die nu nog Nederlands zijn blijven staan tot de opdrachtgever vraagt ze te vertalen. Gebruik komma's of haakjes, nooit een lang gedachtestreepje.

**6. Werk op een `claude/*`-branch.** Push daarheen en maak alleen een pull request
als daarom gevraagd wordt.

**7. Vijanden komen niet over keien en ravijnen.** Slangen, fosforslangen en ook
de panters worden tegengehouden door een kei om op te springen en
door de rand van een ravijn: niet lopend, niet met een sprong of een duik, en ze duiken
ook niet aan de overkant op. Zo is een kei of een ravijn voor de speler een schuilplek.
Een schuilplek, geen veilige plek: een slang of schorpioen naast de kei mag Amir bovenop die
kei nog bijten of steken, want hun beet reikt tot de hoogte van een kei. Dat is zo bedoeld.
Uitzondering op verzoek van de opdrachtgever: een bandiet die de stun-counter van de stokken krijgt (of gestund nog een slag)
aan de rand van een ravijn, slaat erin en is dood (`STOK_RAND`, `banRandVal`, zie `notities/stokken.md`); aan de rand
van een galerij of dak slaat de stun-counter (niet de slag erna) hem eraf naar de straat (`FC_VAL`), alleen als hij veilig neerkomt.
Dat doet ook de schouderstoot van Torch, bij de bandiet en de schildbandiet (25-12-2026); de val kost een halve schade.
Een uitzondering mag alleen als de opdracht er expliciet om vraagt, of in een gevecht met
een eindbaas als je daar zelf voor kiest omdat het dat gevecht beter maakt; zeg dan
achteraf dat en waarom. Voor de panter is dat het veld `over: true` in zijn spawn
(`panBaan`); zonder dat veld blijft hij aan zijn kant. De bandiet is de staande
uitzondering: hij vault standaard over een kei naar Amir toe (zie "de bandiet"), zodat
een kei voor hem geen schuilplek is. Dat zet je alleen uit met `vault: false` in zijn
spawn, en alleen als de opdracht daar expliciet om vraagt.

**Vijanden gaan niet over treden; de weg omhoog is een lift.** Een vijand loopt op gelijkvloerse grond
en blijft op zijn niveau: terrassen en treden houden hem tegen (naast keien en ravijnen, regel 7). Hij
stapt geen trede op of af. Een terras, mesa of muur op het oppervlak boven een gang houdt een vijand in die
gang niet tegen: dat staat op de savanne, niet in de gang (`blocksMonster`, `terrainHGang`). Omhoog of omlaag komt hij alleen mee met een lift of rijzend stuk grond dat
op zijn x omhoog of omlaag komt: dan rijdt hij mee, net zoals Amir (`rijsDraagtMob`, zie "rijzende
grond"). De bandiet en de kooiman blijven daarnaast op hun eigen niveau en halen niet uit over een
hoogteverschil (`banZelfdeHoogte`, `kooiZelfdeHoogte`: de vloer onder Amir vergeleken met hun eigen vloer).
Uitzondering op verzoek van de opdrachtgever: de chaser (`chaser: true`, de Asloper uit `enemies/bandiet_as/`) springt
van een galerij, dak of terras naar beneden als Amir lager staat (`BAN_GJ`, `banGjStap`, zie "de chaser" in
`notities/bandiet.md`), en staat zijn doel hoger of staat er een wand tussen (de wal met de poort dicht, `banOpDoelH`), dan springt hij er trede voor trede heen over wat er op de weg ligt, alleen op treden die ergens heen leiden (op The Raid de kar, de kisten en de wal, aan de dorpskant de put, de springdoek en de kap; `BAN_OP`, `banOpDoel`, `banOpStap`, zie "de klimsprong" in `notities/bandiet.md`). In de straten klimt hij zo ook over een kraam of een put naar een dak of galerij (`stadDunBij`). De dunne platen van The Raid en de kramen dragen alleen hem (`vloerDun`, `raidVloerBij`); voor de andere vijanden blijven het platen waar ze voorlangs lopen. Uitzondering op verzoek van de opdrachtgever: de schildbandiet springt met zijn aanval van een terras, dak of kooi naar beneden als Amir een half tot een heel niveau lager vlak voorbij de rand staat (tot `SCHB_AF.max`, 300: een rieten kraamdak wel, een galerij niet), en nooit terug omhoog (`SCHB_AF`, `schbAfDoel`, zie "de sprong omlaag" in `notities/schildbandiet.md`). Uitzondering op verzoek van de opdrachtgever: de terugslag van Full Circle slaat een bandiet of schildbandiet van een galerij of dak naar de straat, alleen als hij daar veilig neerkomt (`FC_VAL`, `fcValLanding`, zie `notities/combo.md`). Uitzondering op verzoek van de opdrachtgever: in de arena met levels (`ARN_LV`) klimt een chaser over de drie richels naar de looprand en springt hij eraf; de rest blijft boven, ook de schildbandiet (`arnKlimDoel`, zie `notities/arena-levels.md`). Uitzondering op verzoek van de opdrachtgever: staat Amir op een springdoek, een rieten kraamdak of de doek van
een kraam (die tellen niet als vloer), dan slaan de bandiet, de schildbandiet en de zweepman toch als hun slag er
in de animatie bij kan, genoeg van Amir binnen het bereik van hun wapen (`amirOpDoek`, `slagBij`, `banKanBij`,
`schbKanBij`, `zwmKanBij`, `BAN_BIJ_MIN`). Alleen de slag zelf; dolkworp, vault en hinderlaag niet.
De uitzondering is een opstapje: een terras met `opstap: true` (tot `OPSTAP.max`, 32) lopen Amir en de lopende vijanden op en af,
op verzoek van de opdrachtgever; slangen en schorpioenen niet (zie "opstapjes" in `notities/stad.md`), behalve op de treden van de tempel van The Raid: die lopen alle vijanden op en af (`tempelTrede`).

**Over plateaus klimmen is uit (opt-in, nergens in een level).** Met `klim: true` in een spawn stapt een
slang of fosforslang wel terrassen op en af, stap voor stap (`KLIM_STAP`, `KLIM_V`, `klimBase`, in
`blocksMonster`/`dropAhead`/`slangSchuif`). Dat gaf zweven op een trap (de hoogte liep achter het blok
aan), en is daarom in geen enkel level meer aan. Het zit nog wel in de sandbox onder Vijanden, bij
Slangen, **Klimt terrassen** (`sbKlim`), om het te bekijken.

**8. Geen versienummer in de code.** Linksboven staat vanzelf van wanneer de versie is die je
speelt, en onder **Updates** in het menu staan de laatste vijf samengevoegde pull requests, van
GitHub zelf, met per stuk of hij al in die versie zit. Zet dus nergens een nummer bij: vroeger
paste elke pull request dezelfde regel aan (`VERSIE`), en twee die tegelijk openstonden botsten
daar altijd op. Geef een pull request wel een titel die zegt wat er nieuw is, in een paar woorden:
die titel is wat de speler onder Updates leest.

**9. Een speer in een houten runeschijf blijft vastzitten.** Op een rots, in de rotswand of bij de
grot: wie de schijf raakt is zijn speer kwijt, en E haalt hem er niet uit. Het spel geeft er niet
vanzelf een nieuwe voor terug; of en waar de speler een nieuwe krijgt (een skelet, een speer in de
grond) is een keuze van het level, en een level zonder mag juist de uitdaging zijn. Wel moet die nieuwe
speer te halen zijn: een doornbos na de rune en voor het skelet houdt je voorgoed tegen, want zonder
speer kap je het niet (behalve met het mes van Jackal Fang). `levelcheck.py` meldt dat onder `speer na een rune`.

En de speer bij dat skelet moet ook echt te trekken zijn: E vasthouden kost zo'n 2 seconden stilstaan
met lege handen (`SKELET.trek.duur`), dus het eerste skelet na een rune hoort een vrije pull-zone te
hebben. Een slang, schorpioen, fosforslang of hyena mag er dichtbij staan (traag of wachtend, en de
lage zwaai werkt zonder speer), maar een charger niet zomaar.

Een krappe pull mag wel een bewuste uitdaging zijn, en dat geldt breder, ook voor toekomstige
mechanieken: een situatie mag zwaar en krap zijn als bewuste keuze, de vijand mag dus wel wat doen,
zolang hij te doen blijft en niet onmogelijk is. Bij de speer na een rune is het verschil: een
bandiet (net onder sprint, blijft je op de hielen) geeft ook met weglopen geen raam. `levelcheck.py`
(onder `speer na een rune`, met `SPEER_HAAL_VRIJ`) meldt daarom een bandiet binnen 1200 px voorbij het
skelet als FOUT. Dit kwam uit Valse Koning 1, waar twee bandieten op het skelet stonden.

**10. Werk zuinig, maar hou de kwaliteit.** Deze HTML is groot en de hele geschiedenis gaat elke beurt opnieuw
mee, dus token-verbruik telt. Houd je aan deze volgorde:

- **Breed of diep uitzoekwerk door de codebase** (iets vinden dat over veel secties verspreid zit, een bug
  diagnosticeren waarvan je alleen de conclusie nodig hebt) delegeer je naar een Sonnet-subagent, zodat dat zware
  lezen buiten de dure hoofdcontext blijft en alleen de conclusie terugkomt.
- **Kleine gerichte lookups** (een bestandsnaam, één functie, een paar regels) doe je zelf met grep en een
  gerichte read: een subagent kost daar meer dan hij bespaart.
- **Implementatie en edits** doe je zelf, niet in een subagent, zeker niet in een bestand dat je tegelijk bewerkt.
- Weeg het per taak af: delegeer alleen als het echt tokens scheelt, en zeg kort waarom.
- Een losstaande taak hoort in een eigen, korte chat: een lange chat met veel features betaalt de opgebouwde
  context telkens opnieuw. Stel een verse chat voor als een nieuw verzoek los staat van wat er nu loopt.

**11. Raak je een onderwerp uit de index aan, lees dan eerst zijn notitie.** De tabel onder
"Waar wat staat" wijst per onderwerp naar een bestand in `notities/`; de volledige uitleg,
de meetgeschiedenis en de sandbox-knoppen staan daar, niet meer hier. Is het breed, laat een
subagent die notitie lezen en alleen de conclusie teruggeven (regel 10).

**12. Bazen zijn een eigen categorie, en een baas komt er alleen na toestemming.** Het spel kent drie
soorten tegenstanders:

- **Vijanden**: zandslang, zwarte slang, knockslang, fosforslang, schorpioen, hyena, bandiet, schildbandiet,
  kooiman, kruisboogbandiet, zweepman en Jasusi (de spion). Die mag je in de sandbox en in een testlevel (regel 1 en 3) gewoon neerzetten.
- **Bazen**: de panter (zwart, en wit in een winterlevel: dezelfde spawn `k: 'panter'`, altijd met `boss: true`
  en de arena-camera, drie treffers), de baviaan (`BAVIAAN`, de eindbaas in wording) en Brutus (in beeld Nyundo,
  `BRU`, de baas van Stad 6: Het plein, zestien treffers, zie `notities/brutus.md`) en Murghtaan (`MUR`, de bezeten
  hyena, door de opdrachtgever ook **de hyenabaas** genoemd, de baas van de episode Murghtaan, zie `notities/episodes.md`). Een baas zet jij
  nergens neer zonder dat de opdrachtgever het goed vindt: niet in een level, niet in een arena-golf, en ook
  niet "even om iets te laten zien". Dat vraag je vooraf, per geval, voordat je iets bouwt. Mag het, dan bouw
  je het; zonder antwoord bouw je het niet.
- **Arena's**: de geënsceneerde eindgevechten, zoals de bandiet-arena (`bandArena`; het level Valse Koning 8 waar hij in stond is weg), en in de sandbox de arena-modus en de arena gates
  (`sbGates`, drie poorten met rondes, zie `notities/arena-gates.md`). Dat is een vorm van level, geen baas: er staat geen
  baas in, maar golven vijanden tussen twee wanden met de camera in het midden. De kooiman-baas uit
  `notities/kooiman-baas.md` is een concept voor zo'n arena en is nog niet gebouwd. Een nieuwe arena is een
  nieuw level en valt dus onder regel 3.

Deze regel gaat over wat jij bouwt. De speler zelf mag in de Maker nieuwstijl een panter of baviaan in zijn
level zetten, en de knoppen daarvoor blijven staan: haal ze niet weg en zet er geen rem op. De bestaande
levels (de baviaan in Baboon 1, de arena's) en de bestaande testlevels blijven
zoals ze zijn, net als de knoppen **Als eindbaas** en **Baviaan** in de sandbox.

**13. Een stadsverbetering gaat volgens de werklijst.** Vraagt de opdrachtgever om een stadsverbetering,
lees dan eerst `notities/stad-verbeteren.md` en volg "Zo werken we": een stap per keer, eerst precies 3
suggesties zonder iets te bouwen, de opdrachtgever kiest er een, bijsturen tot het goed is, en pas dan
afvinken en het cijfer bijwerken.

**13b. De kit van Amir verbeteren gaat volgens de takenlijst.** Vraagt de opdrachtgever om de kit-lijst
("verbeter Amir kit"), lees dan `notities/kit-verbeteren.md` en volg "Zo werken we": laat de open taken zien,
de opdrachtgever kiest er een, bouwen en bijsturen tot het goed is, en pas dan afstrepen en het cijfer bijwerken.

**14. Impungushe ligt stil.** Breng de tribe Impungushe (de jakhals, het mes, Feign Death) niet zelf
ter sprake: stel er geen ideeën, talents of abilities voor in, en deel er niets bij in, tot de opdrachtgever
er zelf weer mee begint. Bestaande code blijft gewoon staan (het mes en Feign Death slapen, `KIT_SLAAPT`); de
knoppen en de kaart zijn met de talents verdwenen. Ideeën voor de kit staan in `notities/kit-ideeen.md`.

**15. Online spelen is voorlopig voor laptops.** Multiplayer (Co-op en Duel) hoeft alleen op laptops te werken, ook op
verschillende netwerken; een telefoon op mobiele data hoeft niet. Stap 3 van de netcode (een eigen TURN-server) staat
daarom in de wacht: bouw hem niet en stel hem niet voor, tot de opdrachtgever er zelf om vraagt. Wat er al is (STUN,
de gratis openbare TURN-servers en het relais) blijft staan: het relais is ook het vangnet voor een laptop op een
streng netwerk. Zie "Voor wie" in `notities/multiplayer.md`.

**16. Kansen gaan met een knikkerzak.** Een kans in het spel (een crit, een leven terug, wat er uit een ton komt) trek
je niet met `Math.random() < kans`, maar uit een knikkerzak (de marble bag): zoveel knikkers waarvan zoveel raak, zonder
terugleggen, en een lege zak gaat geschud weer vol. Zo is 1 op 10 echt 1 op 10, zonder lange reeksen pech of geluk.
Voorbeelden: `critZak` (True Flight), `mpcKnikker` (de tonnen van Co-op), `ardhiKnikker` (de Ardhi-wapens).
Wat de speler zelf meebrengt (True Flight, de speersoorten, Ardhi, Kovu) en de buit van Reinier houdt zijn zak over de
levels van een run, een Co-op-potje of een episode (`zakkenRunReset`), zodat een zak die een level niet leegraakt eerlijk
blijft; een kleine kans voor de eigen kracht houd je klein (2 op 3, 1 op 4), zodat een gekocht wapen betrouwbaar voelt.
Een verrassing van de wereld (een spawn, Kivuli, het altaar, buit) of sfeer (een stem, een lach, de slangenkop) krijgt
een dubbele zak met dezelfde kans (2 op 6 in plaats van 1 op 3), zodat de speler geen vast ritme kan tellen. Oudere kansen die nog met `Math.random()` gaan (Gris-gris) laat je staan tot de opdrachtgever
erom vraagt; een nieuwe kans gaat altijd met een zak.

**17. De telefoon ligt stil.** Op verzoek van de opdrachtgever (28-11-2026) doen we voorlopig niets met de telefoon: bouw
er niets voor, stel er niets voor voor, test er niet op en zet het niet als open punt in een notitie. Wat er al is
(knoppen, de camera voor de telefoon, schermformaten) blijft staan en hoef je niet bij te werken; breekt een nieuwe
wijziging iets op de telefoon, dan is dat geen reden om het te laten. Pas als de opdrachtgever er zelf weer over begint,
komt de telefoon terug.

**18. Goedgekeurde Grok-beelden staan in de repo, en Claude zet ze er zelf in.** Een nieuw Grok-beeld of een nieuwe stem maak je
alleen met toestemming van Tom, per keer (31-12-2026). Op verzoek van de opdrachtgever
(29-12-2026; eerder downloadde hij ze zelf). Is een Grok-afbeelding of clip goedgekeurd of de bron van een asset of
personage, dan haalt Claude het originele bestand op via Toms Chrome, controleert het (SHA-256 gelijk aan wat Grok geeft)
en zet het in de `bron/`-map naast dat asset, met de hele Grok-ID in de bestandsnaam (`plaat_grok_<id>.jpg`,
`clip_grok_<id>.mp4`). De stappen staan in het claude.ai-project (`claude/grok_ophalen_via_browser.md`). Een schermopname
is geen origineel: staat er toch een, zet dat dan in `notities/licentielog.md` en vervang hem zodra het kan. Alleen als het
ophalen echt niet lukt, vraag je Tom om de download, met de link naar de Grok-pagina (`https://grok.com/imagine/post/<id>`).

**19. Een kwetsbaar moment van een vijand beweegt.** Op verzoek van de opdrachtgever (03-12-2026): een strafvenster,
uitrustmoment, wankel, vastzittend wapen of ander open moment van een vijand is nooit een stilstaand beeld. Hij hijgt,
leunt, zakt in, wankelt of rukt: iets dat zijn lijf zichtbaar beweegt, zodat de speler ziet dat hij open is en het niet
leest als een bevroren sprite. Een lange stop in een reeks (zoals de 0,25 s op d32 in de draaizwaai van Reinier) is
daarom geen venster. Heb je de frames niet, beweeg hem dan eerst in code (ademen, inzakken, zoals `REI.adem` en
`REI.zak`) en stel nieuwe art voor; bij een nieuwe vijand plan je de beweging van zijn open momenten meteen mee.

**20. De documentatie houd je zelf bij.** Op verzoek van de opdrachtgever (13-12-2026): hij wil er niet aan hoeven
denken. Aan het eind van elke taak, in dezelfde pull request als de code: de notitie van het onderwerp klopt weer, een
nieuw onderwerp staat in `notities/index.md`, een nieuw besluit van de opdrachtgever staat in `notities/besluiten.md`
(datum, wat, waarom; ontbreekt de reden, vraag hem), en wat niet meer klopt is verbeterd of weg. Draai
`python3 tools/docscheck.py` voor je commit en los elke FOUT op. De Stop-hook (`.claude/hooks/docs-bijhouden.sh`) en de
GitHub-check (`.github/workflows/documentatie.yml`) zijn het vangnet, niet de manier van werken. Was er echt niets te
documenteren (een kleine bugfix die niets verandert aan hoe iets werkt), zeg dat dan kort.

**21. Wat je in ElevenLabs of Grok maakt, log je.** Op verzoek van de opdrachtgever (19-12-2026): hij wil kunnen
aantonen dat alles met een betaald abonnement gemaakt is. Alles wat Claude in ElevenLabs maakt (ook wat niet in het
spel komt) en elk goedgekeurd Grok-beeld krijgt meteen, in dezelfde taak, een regel in `notities/licentielog.md`: datum,
dienst, wat, bestand, stem of prompt, en de Grok-ID voluit. Wat Claude in ElevenLabs maakt, komt van zijn betaalde
account. Wat hij zelf maakt, zet je erbij als hij het noemt. Een regel gaat er nooit uit.

**22. De vuurspuwer heeft een basis.** Op verzoek van de opdrachtgever (26-12-2026): de versie uit Co-op Survival is de
basis, ook in de solo levels, overal behalve in de testlevels. Vraagt hij een wijziging aan de vuurspuwer en gaat het niet over een
testlevel, dan verandert het dus overal mee: Survival, The Clay City, The Ember Road en de Co-op episodes, solo en samen. De kit staat in
`VUUR_BASIS` (gezet door `mpWapenLevel`), de getallen in `VS`, `KAL` en `ILUVATAR`, en wat je koopt in `MPC_WINKEL`; zet er dus nooit een uitzondering
voor een enkele modus bij. De testlevels zijn de reeks Mwenge, de levels met het keuzescherm en Reinier (Elite tests). Nakijken: `node tools/vuurbasis_test.js`.

**23. Een aanval heeft vijf stukken.** Op verzoek van de opdrachtgever (28-12-2026): elke nieuwe vijand krijgt van het begin af aan een langere
aanloop, en de rest van de tijd goed verdeeld over versnelling, haal, klap en herstel, met een echte beweging naar voren in de haal. Neem dus nooit
het tempo van de Grok-clip over. De tabel met richtgetallen staat in `notities/art-stijl.md` ("Een aanval bouw je in vijf stukken"), het voorbeeld
is `NAN_TEMPO` (N'dondo). Meet het na voor je het laat zien: tijd tot het eerste raakbeeld, en hoeveel Amir hij naar voren komt.
Elke slag of stoot heeft een doorstap (Tom, 01-01-2027): het been dat rechts staat komt links, zonder tussenstapje, met indraaiend bovenlichaam waar dat logisch is.

**24. Een winkel hoort bij zijn soort gebouw.** Tom, 31-12-2026: komt er een winkel van Duka of Bibi Shani in een huis van Ishmul, een huis van
Kofara of een koepelhut, dan is het de kamer met diepte uit `WINKEL_KAMERS` (`winkelKamers`, `notities/kamers.md`, "De standaard per gebouw"). Bij een
nieuw soort gebouw overleg je eerst met Tom hoe de winkel wordt; je bouwt er niet zelf een.
