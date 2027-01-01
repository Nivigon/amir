# Overdracht: kelderingang van voren en de aanbouw (Ishmul)

Stand 14-12-2026. **In het spel**: aanbouw 2 (driehoekjesband) met de dichte kelder ervoor staat in de Water Court van
Ishmul, rechts tegen het losse huis (gevel 3), in een nieuw stuk tussen dat huis en de stenen brug (de Water Court is daarvoor
400 langer gemaakt, zie `notities/multiplayer.md`). De kelder is dicht. Alleen de designer (de rol in de testers-Sheet,
`ppDesigner`) ziet er een E. Erachter ligt sinds 1-1-2027 de waterkelder (`WKEL`, hieronder; eerst een kale kamer), ver van de
straat (`WC.kelder`): boven aan de trap brengt E hem terug voor de kelder, en de houten deur met E naar de winkel van Duka, direct
voor de toonbank. Voor de anderen is er geen E, en wie in de kamer is
staat voor hen uit beeld (zoals in de winkel). De open stand zit nog niet in het spel.

## Het teken: de kelder open voor iedereen

Op verzoek (14-12-2026), een geheim voor de testers. Bij elk bezoek aan de Water Court trekt de host uit een knikkerzak
(`kvoorTrek`, `KVOOR.teken.kans`, 1 op 4) of de kelder open is, en stuurt het mee met `winkel` en `arnUit` (`kt`, in
`pvp.coop.kt`). Is hij open (`kvoorOpen`), dan kan iedereen erin tot de Water Court dichtgaat (`wcDicht` zet `kt` terug).
**Er staat geen E in beeld** (`verstopt` in `kvoorEBij`): wie het weet, gaat voor de kelder staan en drukt E. Alleen de
designer ziet de E, en hij kan er altijd in.

Het teken staat niet bij de kelder:
- **Overdag** cirkelen drie witte reigers om de punt van de middelste toren van het paleis in de verte
  (`kvoorTekenLucht`, vanuit `stadAchter`, met de parallax van het paleis; de helft van de ring achter de toren komt voor
  het paleis, de andere helft erna). Je ziet het vanaf het plein van Ishmul en het begin van de Water Court; verder op het
  hof staat het aquaduct ervoor, en zo blijft het: vogels voor het aquaduct zag Tom als raar, het teken hoeft niet overal
  zichtbaar te zijn ten koste van de lagen (14-12-2026). Beter zichtbaar gemaakt op verzoek (14-12-2026, twee testers gingen erin terwijl Tom de reigers
  niet had gezien): ruim twee keer zo groot als de reigers die overtrekken (`span` 0,05), een wijdere, tragere kring
  (`rx`, `ry`, `v`) iets lager rond de punt, en een dikkere rand (`dik`). Open of dicht is bij iedereen hetzelfde (de host
  trekt, `kt`); alleen de stand in de kring loopt op de eigen klok (`stadNu`).
- **'s Nachts** (`vlmAan`: de nacht, de diepe nacht en Clear night) geen reigers bij het paleis: de vleermuis die af en toe
  over de straat schiet vliegt dan met z'n tweeën, vlak bij elkaar, en vaker, met twee keer het fladdergeluid gestaffeld
  (`VLM.duo`, zie "de vleermuizen" in `notities/stad.md`). In de diepe nacht hoor je ze vooral.

In de README, op verzoek: wie het opzoekt, weet het (14-12-2026).

## Een foute E: rammelen en op slot (17-12-2026)

Besluit van Tom: testers vonden de kelder door bij het langslopen E te spammen, en dan deed het teken er niet meer toe.
Daarom (`kvoorRammel`, `kvoorSlot`, `KVOOR.rammel`):

- Drukt een speler E bij de kelder terwijl hij dicht is (geen teken, `kvoorOpen` onwaar), dan geeft `kvoorEBij` een
  `{ soort: 'rammel' }` (ook `verstopt`, dus nog steeds geen E in beeld) en doet `binnenE` `kvoorRammel`: een van de twee
  rammels uit een knikkerzak (`kvoorRammelZak`, regel 16), `KVOOR.rammel.vol` (zachter dan de deurslag: een hint, geen
  alarm), en de dichte plaat trilt kort heen en weer in `kvoorTeken` (`kvoorTrilT`; `tril` s, `keer` keer, uitslag `uit`
  Amir, uitdempend: een paar pixels).
- Daarna zit de kelder voor die speler op slot voor de rest van het potje: ook met het teken (de reigers, of 's nachts de
  twee vleermuizen) geeft E alleen het rammelen. Het slot is per speler en lokaal: er gaat niets over de lijn, `kt` blijft
  bij iedereen gelijk.
- **Wat een nieuwe game is** (afgestemd met Tom): het potje, `pvp.run`, dat de host bij elke start kiest (`mpCoopStart`) en
  over alle rondes en bezoeken aan de Water Court en de arena houdt. Een nieuw potje (Rematch na Game over, of via de lobby
  opnieuw starten; het menu en Leave komen daar ook op uit) heft het slot op. Een refresh met Rejoin is hetzelfde potje en
  houdt het slot: het staat in localStorage (`amir.kvoorSlot`, `KVOOR_SLOT`) met het potje als waarde, zodat verversen de
  kelder niet weer opent. Co-op solo werkt hetzelfde.
- De designer (`ppDesigner`) valt erbuiten: hij gaat er altijd in en zet nooit een slot.
- De geluiden: `sounds/kelder_rammel1.mp3` en `sounds/kelder_rammel2.mp3` (ElevenLabs Sound Effects, zie `notities/audio.md`).

### Het testlevel: Stad 21, The cellar door (op verzoek, 17-12-2026)

Tom wilde het als designer kunnen proberen, en voor de designer gaat de kelder altijd open. Daarom `STAD_21` (City tests):
een kort stuk straat met twee huizen, de aanbouw met de kelder rechts tegen het tweede (`kelderVoor: { gevel: 1, proef: true }`),
en de kamer erachter (zonder boog naar Duka: er is geen winkel). Met `proef` (`kvoorIsProef`, `kvoorDesigner`, `kvoorProef`):

- telt de designer niet: hij speelt als iedereen (geen E in beeld, geen vrije doorgang);
- komt het teken (de drie reigers om het paleis, `stad.paleis`) `KVOOR.proef.na` seconden (10) na de start; het laadscherm
  telt niet mee (`laadWacht` zet de klok opnieuw);
- geldt het slot tot R of een nieuw begin (`kvoorProefReset` in `kvoorLaadLevel` en `restart`), niet per potje en niet in
  localStorage.

Proef (17-12-2026, Playwright, als designer): dicht E rammelt en zet het slot, met het teken alleen rammelen, na R dicht en
geen slot, met het teken erin (geen E in beeld), in de kamer, met de deur terug; geen 404.

## De waterkelder (`WKEL`, namen met `wkel`; Ishmul en Stad 31)

Tom, 01-01-2027: de kale kamer achter de kelder in de stijl van de nieuwe kelder van Kofara. Hij koos de waterkelder, en daarna de rechte houten deur en het
donkere water ("A, B, maar wel mooi stromend water. maak maar een test level"). Eerst alleen in **Stad 31: The cellar of the Water Court** (`STAD_31`,
City tests, Ishmul), en sinds dezelfde dag in Ishmul zelf ("ok hij mag live in the ishmul map"): `lv.waterKelder` in `MP_ISHMUL_LEVEL`, dus ook in
de maps die er een kopie van zijn (The Caravan, The Heist, The Arena). Stad 21 houdt de kale kamer.

- **In Ishmul blijft hij geheim**: alles van het teken en het slot hierboven geldt nog, zonder E in beeld (`kvoorEBij`). In Stad 31 staat hij altijd open
  (`kelderVoor.open`), met de drie testknoppen; die zijn er alleen daar (`waterKelder.start`).
- **Het uur** (`vhnUurI`): in Ishmul volgt het licht in het trapgat de map: overdag wit, 's avonds oranje, 's nachts blauw en donker (`VHN.uur`, dezelfde kleuren als de
  kelder van Kofara), ook op de trapwand (`vhnVoorUur`) en op wie er staat. De lamp en het water blijven gelijk. In Stad 31 is het altijd dag.
- **Samen**: een plek in de kelder gaat in Amir over de lijn (`vk` in `vhNetStand`), dus je ziet de ander bij dezelfde boog, ook als zijn scherm een andere maat
  heeft. De fakkel gaat voor iedereen aan (`vhf`) en is bij elk bezoek weer uit (`wcOpen`). De schim, het lichtje en de vleermuis ziet ieder voor zich. Is er nog
  iemand beneden, dan wacht de ronde op hem, net als bij de winkel (`wcHostStap`).

- **Van de trap naar links**: de deur naar Duka (E, `WKEL.duka`, zoals de boog in Ishmul voor de toonbank), de lamp, drie bogen met een waterhal erachter waar
  het water van de fontein in valt, een fakkel, en een poort met een hek ervoor (dicht en zwart, zoals in Kofara).
- **Dezelfde ruimte als Kofara**: vloer, trap, schacht en plafond van `VKELDER` (`vhkGrond`, `vhkZet`), lamp, daglicht, licht en schaduw op personen van `VHN`.
  `vhkMid()` zegt waar het midden ligt: `verfhof.kelder`, of `waterKelder.x`. `vhnNu()` geldt voor allebei; `vhnBij` neemt hier `WKEL.bron`.
- **In een level**: `waterKelder: { x, start }` (start: hij begint onder aan de trap), een `binnen` met `vhk` en `kelderVoor`, en twee zwevers met
  `look: 'geen'` voor het plafond. `kelderVoor.open` zet de kelder altijd open, met de E in beeld (alleen het testlevel).
- **Het beeld**: `design/stad/waterhof/kelder/`. `achter` is de muur met gaten in de bogen, `water` de hal erachter, `voor` de trapwand, `emmer`, en `web` en
  `web_zacht` het net van licht op het water en op de verre muren. Waterval en plons zijn die van de haven (`val_straal`, `val_plons`), een keer gekleurd (`wkelKleur`).
- **Het water** (`wkelWater`): de hal schuift trager dan de muur (`hal.r`), het oppervlak loopt daartussen op. Stroming, kringen en schuim lopen van de waterval
  weg. Het water is bewust donker en grijzer dan in de haven (Tom vond de eerste versie te licht); alleen de waterval is licht.
- **De val en de plons** (`wkvTeken`, namen met `wkv`; Tom, 01-01-2027, over de eerste versie: "echt slecht geanimeerd", over deze: "ja top dit werkt"). De eerste legde
  drie doorzichtige lussen van de havenclip over elkaar, te traag: een blauwe brij. Nu valt het water echt (`wkvLaag`: elke beeldregel is water van een ander
  moment, met de vaart `val.v0` en `val.g`), springen in de voet losse halve kronen op die een keer omkrullen en terugvallen (`wkvGolf`), en zijn er schuimkluiten
  (`wkvKluit`) en druppels met een kringetje. `wkvH` kiest per keer, dus je ziet geen herhaling. Alles volgt uit de klok.
- **De versierde boog en de natte vloer** (`wknTeken`, `wknStap`, `WKEL.nat`; Tom, 01-01-2027: een voorstel voor water in de ruimte en de waterval als blikvanger). De
  middelste boog is lichte steen met een reiger in de sluitsteen; het water loopt over de rand (`nat.goot`) en blijft als plas staan (`nat.webp`, alleen de natte pixels).
  Waar Amir erdoor loopt komen kringen en een zacht plonsje. De lamp bij de deur is zwakker, het licht bij de waterval sterker (`WKEL.bron` en in `ish.py` `NAT=n`).
- **De schim en de vleermuis** (`wksSchim`, `wksBat`, `WKEL.schim`, `WKEL.bat`; Tom, 01-01-2027, tijdelijk). Om de 35 tot 60 s loopt er iemand met een kap door de
  galerij aan de overkant, om en om naar rechts en naar links. Niemand in het bijzonder: de eerste versie, Martine met een groene nevel, vond Tom te herkenbaar. Het is
  de wegloop van Kivuli, een kleur donker (`schim.webp`, `bron/scripts/schim.py`). De gang ligt lager, dus je ziet hem vanaf de knie (`schim.rand`), en alleen in de
  doorkijkjes tussen de pilaren (`schim.gaten`). De vleermuis is die van Ishmul (`VLM`): uit het trapgat onder de balken door en dan door een boog het donker in. Alleen
  sfeer: iedere speler ziet zijn eigen, en je kunt er niets mee.
- **Het lichtje achterin** (`wksLicht`, `WKEL.lichtje`; Tom, 01-01-2027: "je ziet dat iets gebeurt maar niet wat"). In het poortje achter de linkerboog steekt soms iemand
  een licht aan: soms ketst de vonk eerst een of twee keer, dan zie je een kleine schim voor het licht staan (`schim_klein.webp`, `bron/scripts/schim_klein.py`). In 6 van de
  10 keer draait hij zich om en loopt met het licht weg, anders gaat het in een keer uit. De tijd ertussen is met opzet grillig: 14 tot 120 s, vaker kort dan lang, en nooit
  als de schim in de galerij loopt.
- **De knoppen** linksboven (`wksKnopZet`, `wksNu`, alleen in het testlevel, in de kelder): laat de schim rechts, het lichtje links of de vleermuis meteen komen.
- **De fakkel links is uit** (`WKEL.hoek`; idee van Tom, om mensen op ontdekking te laten gaan). Met E steek je hem aan, met de code van de hoek in Kofara (`vhfAan`,
  `vhfH` kiest de kelder). `achter.webp` is de muur zonder zijn licht (`FAK=uit` in `ish.py`), `achter_fakkel.webp` hetzelfde stuk met. Hij blijft branden tot een nieuw potje.
- **Trapgat** (Tom, 01-01-2027: "dit moet mooier"): het plafond hield bij de trap op met een rechte snee. Nu staat er een houten raamwerk omheen, op het eind van de plafondbalk,
  met een hele balkkop en schaduw op de muur (`bron/scripts/schacht.py`, aangeroepen door `ish.py`; alles uit de bestaande plaat). De trapwand loopt in deze kelder door tot de rand
  van het beeld (`VKELDER.tot`); hij werd afgeknipt op `VKELDER.r`.
- **Snelheid** (Tom, 01-01-2027: "waarom word het zo laggy"): de kelder deed ruim 1100 keer `drawImage` per beeld. Het water achter de bogen staat nu op een eigen doek dat 30 keer per
  seconde ververst (`wkelWaterDoek`, `wkb`) en ertussen met de camera meeschuift; het tekent alleen waar een boog open is (`hal.open`). De waterval loopt in hogere stroken over een
  verdubbeld beeld (`wkvRolVan`), de plas ververst 30 keer en het vel over de rand 15 keer per seconde. Een doek met `_vers` blijft op de videokaart, ook met `DOEK_CPU`.
- **Scherpte**: `achter.webp` was twee keer samengeperst. Bewaar hem altijd rechtstreeks uit `ish.py` (kwaliteit 96). Als het spel traag loopt zet Automatisch (`perfTick`) zelf het hele
  beeld op een lagere resolutie, en dat blijft zo: wazig was dus ook een gevolg van traag.
- **Over de voorrand** (`wknRand`, `WKEL.rand`): het water van de vloer zakt heel langzaam als een dun vel over de rand de aarde in, met een paar stroompjes en druppels.
- **Het hek op slot** (`KHEK`, `khekRammel`, `khekTeken`; Tom, 01-01-2027: "dan voelt een speler he, wat is dit"): E voor het hek laat het rammelen met het geluid van
  het luik buiten (`kvoorRammelKlink`) en een zachte tik ijzer, en het trilt even. Er staat geen E in beeld, alleen de speler zelf merkt het, en het zet niets op slot.
  Hetzelfde bij het valhek in de kelder van Kofara, behalve zolang Kivuli bij de poort is (`VHP`).
- **Vooraf klaar** (`wkvBak`, `wkvMaak`): het water wordt in stukjes gemaakt zodra de Water Court open is, anders staat het beeld even stil bij de eerste keer
  binnenkomen. Gemeten zonder videokaart (1920 breed): de kelder zelf kost per beeld minder dan de straat erboven en dan de winkel van Duka.
- **Het geluid** (`wkelGeluid`): een lus van `sounds/haven/val.mp3`, harder dichtbij, stil buiten de kelder.
- **Bouwen**: `bron/scripts/` (`DEUR=R DIM=d python3 ish.py D` geeft achter, water, voor en emmer; `web.py` de twee netten). De paden wijzen naar een werkmap met
  de Grok-originelen uit `design/stad/verfhof/kelder/nieuw/bron/`. De versierde boog en de natte
  vloer komen uit een Grok-edit (3fc337b3-b216-4946-8e5c-99c9b4bd0c1b, in `bron/`), ingepast met `plak.py`; verder is er niets nieuws gemaakt.
- **Testen**: `node tools/waterkelder_test.js` (ook `foto <map>`).
  In Ishmul zelf: `node tools/waterkelder_coop_test.js [map]`, en samen `node tools/mptest.js --wc --deel kelder --spelers 2`.

## In de code (`KVOOR`)

- `level.kelderVoor = { gevel }`: de aanbouw staat rechts tegen dat huis (`stadGevelMaat(..).right`, dus mee met de
  schermmaat), een stukje erachter (`KVOOR.achter`) met een zachte schaduw in de binnenhoek; de kelder staat midden voor
  het zichtbare deel. Beide op de muurvoet (de looplijn min `stadStoepH`), getekend na de stoep, achter kramen en
  personages (`kvoorTeken`).
- De kamer: een `binnen` zonder deur naar de straat (`gevel: null`) met `kelderVoor: true`, een sierdeur en een boog naar de winkel. `kvoorEBij`
  (buiten, in `binnenEBij`) en `kvoorUitBij` (binnen) geven een gewone `in`/`uit`, dus de fade en de E zijn die van een deur.
  `readLevel` neemt `kelderVoor` over, op het level en op de kamer.
- De plaatjes: `design/stad/aanbouw/aanbouw_b.png` en `design/stad/kelder_voor/dicht.png` uit `tools/kelder_voor_knip.py`
  (de kleur afgestemd op het losse huis; de kelder met schaduw op de muur, contactschaduw en stenen drempel, op de helft
  geschreven). Daarna `gen-offline-manifest.py`. Een ander canvas vraagt nieuwe maten in `KVOOR` (het script print ze).
- Testen: een kopie van `tools/mptest.js --wc` met de designerrol (`tlogRol = () => 'designer'`) liep E, de kamer en terug
  na; zonder de rol en bij de gast geen E. Het slot (17-12-2026) zo ook: E bij de dichte kelder rammelt (beide rammels uit
  de zak) en zet het slot, daarna met `kt` aan alleen rammelen; de gast zonder slot gaat erin; de designer altijd, zonder
  slot; een ander `pvp.run` heft het op. Op deze werkplek alleen met `--cb --breed 960 --hoog 540` (twee vensters vol
  geheugen), en de 504's in de console zijn daar de offline-antwoorden van de worker onder druk, geen ontbrekende bestanden.

Niet te verwarren met het kelderluik in zijaanzicht (`KELDER`, Stad 14, `design/stad/kelder/`, zie `notities/stad.md`)
en de kelderzaal onder de grond (`notities/kelder.md`). Dit is een kelderingang recht van voren, tegen een gebouw.

## Wat er ligt

| bestand | wat | Grok |
| --- | --- | --- |
| `design/stad/kelder_voor/bron/grok-image-f828dea6-2b61-49a1-81c3-8f3aaafdf867.jpg` | kelder dicht (goedgekeurd) | https://grok.com/imagine/post/f828dea6-2b61-49a1-81c3-8f3aaafdf867 |
| `design/stad/kelder_voor/bron/grok-image-f1464eae-9d38-46da-bcbe-297a5a583f32.jpg` | kelder wagenwijd open | https://grok.com/imagine/post/f1464eae-9d38-46da-bcbe-297a5a583f32 |
| `design/stad/aanbouw/bron/grok-image-dcd3172d-868a-49b1-b5c1-0210a2536910.jpg` | aanbouw, drie ontwerpen naast elkaar op een vel | https://grok.com/imagine/post/dcd3172d-868a-49b1-b5c1-0210a2536910 |
| `design/stad/kelder_voor/proef/` | proefbeelden in de Water Court (dicht en open, elke aanbouw) en de twee basisbeelden | |
| `tools/kelder_voor_proef.py` | zet een aanbouw en een kelder in het basisbeeld, voor een snelle blik | |

Alle drie op wit. De dichte kelder en aanbouw 2 zijn geknipt (`tools/kelder_voor_knip.py`); de open kelder en de andere
twee aanbouwen nog niet.

## De kelder

- Een dubbel luik met de deuren tegen elkaar (dunne naad, grendel erover), een zware houten rand eromheen en een
  bleke leemrand. Het hout is in Grok opnieuw geschilderd naar de deur van Duka: warm donkerbruin, geen witte plekken.
- Kijkhoek: licht van boven, zodat je het luik ziet liggen. Tom vond dit goed; los op straat voelde het raar, tegen een
  muur leest het meteen als kelder.
- Maat in de proef: 0,65 Amir hoog (het hoogste punt van de leemrand), ongeveer 1 Amir breed.
- **Open**: beide deuren plat opengeklapt naar links en rechts, een donker gat met de bovenste treden die in het zwart
  verdwijnen. Bewust geen licht of gloed in het gat: Tom wil ingame particles en licht (of iets anders) eruit laten
  komen, zodat je ziet dat daar iets is. De open plaat is breder dan de dichte (de deuren steken buiten de leemrand).
- **Let op, het kader**: Grok maakte in de open stand het kozijn iets kleiner. Zet open en dicht op hetzelfde kader
  (leemrand op dezelfde plek en maat) voor je ze wisselt, net als bij de kar (`tools/kar_variant_bak.py`), anders
  springt de rand. `kelder_voor_proef.py` schaalt open nu met de factor van dicht, dat is nog niet pixelprecies.
- Kier-stand: niet gemaakt (Tom vond open en dicht genoeg). Mocht hij komen: edit van de dichte plaat, nooit van de open.

## De aanbouw

- Een herbruikbaar stuk kale leemmuur van een verdieping, om tegen de gebouwen van de stad te zetten als stijlvolle
  verlenging, breed genoeg voor de kelder ervoor. Geen deuren of ramen, de onderste helft leeg.
- Drie ontwerpen op het vel, alle drie goed voor Tom: 1 kantelen en balkkoppen (meest Ishmul), 2 verhoogd midden met een
  band van driehoekjes (meest karakter), 3 plat dak met houten rand, balkkoppen en een luchtgat (rustigst, het luchtgat
  past bij een kelder).
- Op het vel is de afgesneden kant links (hij loopt daar door in het huis). Staat het huis rechts, spiegel hem.
- Grok maakte ze hoger dan breed. Breder maken: de middenstrook oprekken en de randen laten (dat doet de proeftool).
- Leemkleur in de proef afgestemd op de lichte muur van Duka; ingame kleurt de engine (`tint`) en het licht mee, dus
  beoordeel de kleur ingame.

## Wat de proef liet zien

- Schaduw maakt het: een zachte slagschaduw op de muur (zon rechts, dus iets naar links) en een contactschaduw op de
  straat. Zonder voelde de kelder los.
- Een losse drempel van donkerdere steen over de overgang naar de straat. Grok negeerde de drempel in een edit; hij zit
  nu in `dicht.png` (gemaakt door `kelder_voor_knip.py`), net als de twee schaduwen.
- Een luifel of galerij van het huis ernaast hoort ervoor te blijven (de proeftool plakt de luifel van Duka terug).
- Ideeen om het kelder-gevoel te versterken: een klein traliegat laag in de aanbouw, de onderrand iets onder
  straatniveau laten zakken, en vooral de open stand met wat eruit komt.

## Nog te doen

- De open stand in het spel (op hetzelfde kader als dicht, zie boven), met particles of licht uit het gat.
- Wat er in de kamer komt (nu een kale kamer met een raam en twee deuren).

## Lessen voor Grok (voor het logboek van de skill grok-environment-asset)

- Nieuw maken met twee Ishmul-uitsneden als stijlreferentie (de gevel met Amir en de stadsmuur) werkte; een oud
  zijaanzicht als referentie trekt Grok naar die kant.
- "Draw three different designs side by side" gaf drie bruikbare aanbouwen in een beeld; "3 to 4 variants" geeft er een.
- Elke stap als edit van de goedgekeurde plaat: deuren tegen elkaar en houten rand (496fc26e-4b01-45ea-ae9d-16129046026e),
  hout opnieuw (f828dea6-2b61-49a1-81c3-8f3aaafdf867), open (f1464eae-9d38-46da-bcbe-297a5a583f32). De vorm bleef staan.
- Een uitsnede van de deur van Duka als tweede beeld bij een edit nam de houtkleur over en haalde de witte plekken weg
  (bij de kar deed een tweede beeld niets, maar daar ging het om een hele andere stijl).
- "The inside is dark, never white, no light, no glow" gaf een donker gat met treden: diepte zonder gebakken licht.
- Een klik op een prompt-chip in Grok zet een oude prompt terug in het veld: altijd de verzendknop gebruiken.
- Afgewezen tussenstappen: 8ccf90f5-b23a-4ac5-956b-e02f2d3e7ca2 (plat, deuren los), 9b97939a-17c1-4e9d-b2cc-979844022e7c
  (rechtop, leek een kastje).
