# De tools (volledige uitleg)

## De testronde: tools/test.js

`node tools/test.js` toont de onderwerpen (`kleur`, `torch`, `revive`, `winkel`, `geluid`, `maker`, `rook`). `node tools/test.js torch` draait alles wat daarbij hoort, hooguit drie naast
elkaar en binnen het vrije geheugen, met een regel per test en onderaan het overzicht. `levelcheck` en `docscheck` gaan altijd mee.

- **Tijdens het bouwen** `--snel` (alleen de korte, solo) of `--alleen winkel` (op naam). **De volledige ronde een keer**, vlak voor de pull request, op de achtergrond.
- `rook` (elk testlevel, in drie delen via `rooktest.js --deel 1/3`) alleen na een grote wijziging.
- Een ander woord zoekt `tools/*woord*_test.js`, dus `node tools/test.js kivuli` werkt ook.
- Van `mptest.js` past er een tegelijk op een machine van 16 GB (`gb` in het script). Draai naast de testronde niets anders zwaars.
- `node tools/mptest.js --schuil --spelers 2 [--deel emotes|aanval|toetsen|berichten] [--stokken gast|--vuur gast]`: een speler in de schuilplaats van de haven, een ervoor; niets te zien, alleen doffe klanken.
- Gemeten op 25-12-2026: `torch winkel --snel` 4 minuten; `torch revive rook` samen (24 tests) 36 minuten.
- Een misser draait hij niet vanzelf opnieuw. Kijkt een online test direct na een actie, gebruik dan `tot(...)` met een wachttijd: de ander heeft een tel nodig.
- Een nieuwe test zet je bij zijn onderwerp in `ONDERWERP`.

## Levels nakijken: tools/levelcheck.py

Na elk nieuw level, en na elke wijziging aan een level, draai je:

```
python3 tools/levelcheck.py            alle levels
python3 tools/levelcheck.py "Test 4"   alleen de levels waarvan de naam dit bevat
python3 tools/levelcheck.py -v         ook de info-regels
python3 tools/levelcheck.py level.json een level uit de Maker (Spel-JSON), voor het in de HTML staat
```

Het script leest de leveldefinities uit de HTML, samen met de getallen waar het spel
zelf mee rekent (`CHAR_H`, `JUMP_V`, `GRAVITY`, de loopsnelheid en de sprint, `PLAFOND_WEG`,
de maten van keien, klif en fakkels). Het verandert niets aan de levels, het meldt alleen.
FOUT betekent: stuk, of tegen een regel uit dit document in. LET OP betekent: het werkt,
maar krap, of het spel lost het stilletjes voor je op. Een nieuw level gaat pas de deur uit
zonder FOUT. Wat het nakijkt: velden die `readLevel` niet kent, vaste dingen waar later een ravijn
openscheurt, ravijnen tegen de echte
sprong (met het plafond en het water erbij), decor boven een ravijn met dezelfde maten als
`schoonLevel`, het plafond boven keien en treden, rechtop kunnen lopen, of elke trede met
een sprong, een richel, een kei, de rijzende grond of een sprong van een buurterras over een dodelijk gat te halen is, of de klif achter de fakkels staat, alles
rond een gang onder de grond (zie "hoogteverschil onder de grond"), of er na een rune een doornbos voor het
volgende skelet staat (`speer na een rune`), en met `valschade` of Amir
de vallen langs de route overleeft. Daarnaast kijkt het of elk konvooi van The Heist (`HEIST.puzzels`) minstens twee hyena's aan de dissel heeft (een plek in `KV.trekZone`), anders FOUT (`heist_trekkers`; ook met het filter `heist`), en of de set voor vier spelers (`HEIST.vier`) klopt: trekkers, plaatsing, twee karren, hooguit 22 tegelijk en het cijfer in de band (`nakijk` in `tools/heist_vier.py`).

**Op de grond** (`op de grond`): een savannelevel met planten hoort `plantVoet: true` te hebben, een plant staat niet met zijn voet over
de rand van een terras, `gras_c` ligt niet voor een stam (`VOET_IN_PLAAT`, een nieuwe boom hoort daarbij), en een lagere laag houdt
niet samen met een hogere op. Het beeld zelf ziet het script niet: loop het level ook af.

**De sprong.** `JUMP_V` en `GRAVITY` geven op papier 208, maar het spel rekent per beeld (eerst
de zwaartekracht, dan de hoogte), en dan komt hij lager uit: op 60 beelden per seconde 200, op het
traagste toestel (het spel neemt hoogstens 0,05 seconde per beeld) 184. Gemeten: een trede van
199 haalt hij, een van 203 niet. Het script rekent daarom met 200, en de sprong over een ravijn
ook per beeld.

**De route.** Voor de vallen loopt het script het level af zoals een speler dat doet: naar links,
over een gewoon ravijn springend, tegen een wand of kei op, en van een rand af op looptempo. Van
een kei of een richel springt hij liever dan dat hij valt, als hij dan hoger uitkomt. Waar hij
neerkomt rekent het per beeld uit, dus een val van een terras op een lagere trede die net verderop
begint, telt als de kleine stap die het in het spel ook is.

Maten die aan het scherm hangen rekent het uit voor 1280 bij 720 op Formaat 25; met `--hoog`
en `--formaat` kijk je een ander scherm na.

**Meldt iemand iets in een level dat niet samen kan** (een laag plafond boven een kei om op
te springen, een poel vlak voor een ravijn), dan komt dat er als regel bij: een functie met
`@regel('naam')` in `tools/levelcheck.py`, met de getallen uit de code en niet uit het hoofd.
Draai daarna alle levels opnieuw en meld wat de nieuwe regel in de bestaande levels vindt,
zonder die levels aan te passen (regel 1).

## De speelrobot: tools/speelrobot.js

`levelcheck.py` rekent, de speelrobot speelt. Hij laadt het echte spel in Chromium, zet een level
klaar en loopt het naar links uit op een vaste 60 beelden per seconde, los van hoe snel de
computer is. Hij springt als hij vastloopt, springt over een ravijn zonder gang eronder, laat zich
in een ingang vallen, pakt zijn speer, steekt naar doornbossen en vijanden voor hem, en blijft op
een kei staan om er vanaf te springen. Hij meldt waar hij landt, wat een val kost, waar hij
vastloopt en wat er in de console staat.

```
node tools/speelrobot.js "Test 4"               een level uit de HTML, op naam
node tools/speelrobot.js level.json --taai      een level uit de Maker; --taai: levens komen terug
node tools/speelrobot.js "Test 4" --shots map   elke anderhalve seconde een schermafdruk
node tools/speelrobot.js level.json --vredig --wacht -1490:12
                                                op -1490 twaalf seconden blijven staan, zonder te steken
```

Regel 7 kijkt hij altijd na: per vijand onthoudt hij aan welke kant van elke kei en elk ravijn
die stond, en komt hij aan de andere kant terecht, dan staat er `REGEL 7` in de uitvoer. Met
`--wacht` laat je Amir op een kei of voor een ravijn staan tot de vijanden er zijn, met
`--vredig` steekt hij niet terug. Bij elk verloren leven staat erbij welke vijand het dichtst
bij was en wat die deed. Met `--hoe` staat bij elke overtreding waar de vijand de seconde
ervoor liep en wat hij deed.

Zo zijn twee gaten in regel 7 gevonden, allebei op telefoonformaat (852 bij 393), waar het spel
trager loopt en vijanden verder achter Amir raken:

- de keien telden voor de vijanden alleen binnen 2600 px van Amir (`platsNear`). Een vijand die
  verder achter hem zat, liep er dwars doorheen. De vijanden krijgen nu alle keien van het level;
- een hyena die buiten beeld op zijn beurt wacht, schoof mee met Amir en kon zo aan de overkant
  van een ravijn opduiken. Hij schuift nu niet meer over een ravijn of kei (`panBaan`).

Daarna: in tien levels op telefoonformaat geen enkele overtreding meer, en in proefstukken met
een kei en een ravijn kwam geen slang, zwarte slang, fosforslang, schorpioen,
hyena of panter erover.

Staat de laadpoort dicht (een winterlevel haalt zijn plaatjes op), dan telt hij dat niet als
vastlopen. Deed hij dat wel, dan sprong hij zodra hij weer mocht, en vloog hij in elk winterlevel
over zijn eigen speer heen; zonder speer kapt hij geen doornbos en staat hij bij het eerste vast.

Hij heeft Node en Playwright nodig (`npm i -g playwright`), en start zelf een webserver. Hij is
geen speler: een eindbaas verslaat hij niet, en een sprong die precies getimed moet worden mist
hij. Loopt hij vast waar `levelcheck.py` niets meldt, kijk dan wat daar staat. Is het de robot,
laat het dan; is het het level, dan hoort er een regel bij. Zo zijn de regels onder de grond
ontstaan.

## Schijven nameten: tools/runecheck.js

`levelcheck.py` rekent met getallen uit de code, maar waar de schijf op een rots zit hangt aan de
alfa van een plaat, en die moet geladen zijn. Daarom doet dit script het in het echte spel: het laadt
de HTML in Chromium, zet elk level met een `runes`-schijf of een `muur` klaar op vier schermformaten
en vraagt het spel zelf van welke afstanden de speer de schijf raakt (`runeStroken`, en voor de
rotswand dezelfde boog tegen `muurSymRaak`). Daarna kijkt het of die strook ook in beeld ligt: de
camera staat op Amir, dus verder dan een half scherm voor hem uit ziet hij de schijf niet.

```
node tools/runecheck.js                 alle levels, op 1280x720, 852x393, 1440x620 en 1920x1080
node tools/runecheck.js "Poort"         alleen de levels waarvan de naam dit bevat
node tools/runecheck.js --formaat 25    het schuifje Formaat
node tools/runecheck.js --schermen 1280x720,852x393
```

FOUT betekent: nergens te raken, of nergens te raken met de schijf in beeld. LET OP: er blijft minder
dan 60 px over. Het meldt per schijf ook waar de rots staat en waar de schijf uitkomt, en dat is niet
overbodig: de rots hangt aan Amirs maat, dus op 1920 bij 1080 staat hij ruim 500 px verder naar
rechts dan op een telefoon. Zet dus niets in de strook waarvan je niet wil dat Amir er staat (een
ravijn, een terras: vanaf een terras gooit hij van een andere hoogte en dan klopt de strook niet).

Nu meldt hij een FOUT in **Test 3**, en dat is er een van voor deze tools: de schijf op de grotboog
is daar alleen van 692 px te raken en dan staat hij op 1280 bij 720 net buiten beeld. Datzelfde geldt
als LET OP voor de rotswand in Test 7. Die twee zijn zo gelaten; De Poorten gebruikt daarom alleen
schijven op een rots.

## Hetzelfde beeld nameten: tools/beeldgelijk.js

Raak je de tekencode aan om hem sneller te maken, dan hoort het beeld niet te veranderen. Dat is
niet met het oog na te kijken: twee potjes lopen nooit gelijk, want het spel ademt op de echte klok
en trekt toeval. Daarom zet je de oude en de nieuwe weg samen in de code achter een vlag, en tekent
dit script hetzelfde bevroren beeld twee keer in hetzelfde potje: een keer met de vlag uit, een keer
met de vlag aan. Daartussen verandert niets (de beeldlus is overgenomen, de klok staat stil, het spel
staat op pauze en de toevalsreeks begint weer vooraan), dus elk pixelverschil komt van de wijziging.

```
node tools/beeldgelijk.js --vlag LAGFIX                een vaste reeks van twaalf levels
node tools/beeldgelijk.js --vlag LAGFIX "Klim 9"       alleen dit level
node tools/beeldgelijk.js --vlag LAGFIX --plekken -300,-2000
node tools/beeldgelijk.js --vlag LAGFIX --breed 852 --hoog 393
```

`gelijk` op elke plek betekent: geen enkele pixel anders. Staat er `max 12 op 1723 bytes`, dan weet je
ook meteen hoeveel het scheelt en waar. Zet de vlag na het nameten weer uit de code; hij is er om een
wijziging te verantwoorden, niet om te blijven staan.

Reken niet met het aantal pixels dat een vulling vraagt: een `fillRect` die buiten het canvas valt
kost bijna niets, want het canvas knipt dat zelf weg. Wat wel kost is een lus die honderden keren
tekent en een doek dat elk beeld opnieuw wordt klaargezet. Meet dus beeldtijden, niet oppervlakte, en
meet de versies om en om, want een enkele ronde is vooral ruis.

## Net verschenen: tools/verschijnen_test.js

`node tools/verschijnen_test.js [kooiman|elites]` (zo'n drie minuten): in Survival solo (Kofara) verschijnt een vijand vlak bij Amir, met een stilgezette
klok. De kooiman en de elites beginnen binnen hun eigen wachttijd (`MPC.spawnRustElite`) geen aanval, en lopen, sprinten en rollen gaat zonder schade door een
verse kooiman heen, terwijl hij zijn kooi opraapt.

## De speer op de kooi: tools/kooi_deuk_test.js

`node tools/kooi_deuk_test.js` (een halve minuut): drie echte steken, lage zwaaien en worpen op een gedekte kooiman in de
sandbox. De kooi breekt pas bij de derde, de stokken tellen niet, en zijn open moment duurt zo'n 1,42 s (`KOOI_DEUK`).
Daarna de drukte (`KOOI_DRUKTE`): met drie bandieten om Amir wacht hij op afstand, met een over komt hij en slaat hij.

## Quests: tools/quest_test.js

`node tools/quest_test.js [map] [--deel quest|log]` (een halve minuut per deel): Bitter Medicine in Stad 30 van het ! tot de beloning, en het questlog, opgeven, de tabbladen van het Kill Book en of elke bladzijde past in beide talen.

## Het Kill Book: tools/killbook_test.js

`node tools/killbook_test.js [--deel spel|menu|tel|stuk] [map]` (een minuut; `stuk` is de gescheurde bladzijde van Rainibe, van de kist tot de film en het Apps Script): de knoppen K, L en I met hun kaartjes, hooguit een scherm open, silhouet, kill en guide, de knikkerzak, elites
zonder tekst, elke vijand op zijn bladzijde, The Snake Pit en een straat, het hoofdmenu en de tab Guides met een nagebootst Apps Script. Hij maakt ook de schermbeelden op 1920x1080.
Samen: `node tools/mptest.js --killbook --spelers 2`. Alles bij elkaar: `node tools/test.js killbook`.

## Joyembe en de Mystery Mission: tools/joyembe_test.js

`node tools/joyembe_test.js [map] [--deel missie|gevecht|wacht|mislukt|sjaal|muur|jaag|ring|sandbox|survival|ronde|beloning] [--klein]`: de hele missie in Joyembe: Test 1 van envelop tot zak, zijn dolken en
zijn zwaard, de zes klappen op het leren schild, Mission failed en de sandboxknoppen. De delen kunnen naast elkaar.
`muur` is de bewaking in Joyembe: Test 2, `jaag` zijn raaf Rosa: duiken, raken, missen, weggeslagen worden en landen.
`survival`, `ronde` en `beloning` spelen het alleen in Survival. Samen: `node tools/mptest.js --missie --cb --leeg --spelers 2` (een helper, een gestolen klap, terug na een refresh; `--weg`).

## De brekende plank: tools/brug_plank_test.js

`node tools/brug_plank_test.js [map]` (een minuut): Reinier slaat over de hele brug van Test 69, van twee kanten, met de grote en de
kleine set: een plank op de brug, een hoop aarde ernaast. In Co-op: `mptest.js --plank` (de gast ziet hetzelfde gat).

## De raaf op de schouder: tools/raafschouder_test.js

`node tools/brandbandiet_test.js [map, of -] [deel 1 tot 3]`: de finisher van Mwenge in Mwenge 16: elke soort bandiet van beide kanten met toetsen rammen (1), een groep en de pauze (2), opnieuw beginnen, Joyembe en het einde (3).

`python3 tools/brandbandiet/bak.py [werkmap]` bakt de film om naar de spelbeelden in `karakters/amir/vuur/brandbandiet/`, `tools/brandbandiet/geluid.py` knipt het tijdelijke geluid. Zie `notities/brandende-bandiet.md`.

`node tools/aambeeld_test.js [map, of -] [deel 1 tot 5]`: de aambeeldslag in Mwenge 15: de Heavy Iron Torch in de hand, spuwen en slaan die gewoon blijven, zes soorten vijanden midden in hun aanval, en de slag zelf (deel 5).

`node tools/robijn_test.js [map] [beeld]`: de robijnfakkel in Mwenge 17: heet worden, vastpakken en smijten, projectielen, Branded, Brinta (elke treffer 1,5 keer) en de stoomspuw. Met een map ook afdrukken van de vlam.

`node tools/raafschouder_test.js [map]`: Ring of Ravens in Mwenge 14 en in de sandbox: heeft elk beeld een plek, fladdert hij in de sprong, vliegt
hij los in de rol, komt zijn lijf na het rennen tot rust, krast hij, en klopt de jacht (duik, schade per soort vijand, terug op de schouder).

## De raven: tools/raaf_test.js

`node tools/raaf_test.js regels`: blijven ze zitten als je eronderdoor rent, schrikt de hele groep na elkaar, vliegt er een naar de camera, klinkt het
geluid een keer, en klopt de verdeling over 400 rondes. `node tools/raaf_test.js beeld raid|poort|kofara|toren map`: vijf schermbeelden, van zitten tot weg.
Met `--cb` het Chromebook-profiel, met `--klein` op 1366 x 768. Het laden duurt een minuut of meer.

## De koereiger: tools/koereiger_test.js

`node tools/koereiger_test.js gedrag` (een halve minuut): waarvan hij schrikt, de kant waar hij heen vliegt, of zijn voeten blijven staan,
de verdeling over 400 rondes en of er nooit twee in beeld zijn. `meet ishmul` of `meet raid` (met `cb` voor het Chromebook-profiel)
geeft de tijd per beeld met en zonder vogel, `film boom map` of `film grond map` een reeks beelden van het opvliegen.

## De caracal: tools/caracal_test.js

`node tools/caracal_test.js` (een paar minuten; `--deel paal|wacht|vecht|dak|zand|speel` voor een deel, `--uit map` voor de schermafdrukken):
meet elke stap of de ketting vastzit en niet uitrekt en of niemand verspringt of zweeft, en loopt Stad 25 uit.

## The Ember Road: tools/gloed_test.js

Samen, met een host en een gast: `node tools/mptest.js --gloed --spelers 2` (zie "The Ember Road samen" in `notities/multiplayer.md`).

`node tools/gloed_test.js` (een paar minuten; `menu`, `levels`, `markt` of `mee` voor een deel, met een map erachter voor schermbeelden): de keuze uit drie
wapens, elke hinderlaag van elk level, het marktplein met alle vier de handelaars voor elk wapen, en of alles meegaat naar het volgende level.

## Geen veilige plek in Kofara: tools/kofara_rand_test.js

`node tools/kofara_rand_test.js [map]`: vijanden vallen aan op de twee kooien rechts en bij een (nagebootste) gast voorbij de linker- en rechterrand van de host.

## De deuren boven in Kofara: tools/kofara_deuren_test.js

`node tools/kofara_deuren_test.js` laat in Co-op per soort een vijand uit een deur op de galerij of het balkon komen en kijkt drie seconden
of hij daar blijft staan, ook als het venster lager of hoger wordt (`--kaart ishmul` voor Ishmul, `--shots map`, `--html bestand` voor een oude versie).

## De schorpioen uit de grot: tools/schorpioen_grot_test.js

`node tools/schorpioen_grot_test.js`: op The Broken Tower loopt een schorpioen uit de grot naar buiten, met Amir in zicht en ver weg, en blijft hij niet in de rots omdraaien.

## De dood van de schorpioen: tools/schorpioen_dood_test.js

`node tools/schorpioen_dood_test.js [uitmap]`: in de sandbox lopend, dreigend en in zijn charge geraakt, een echte steek, de grondklap, een nagebootste gast in Co-op, het lijkenplafond, zonder doodbeelden en de knop **Schorpioen: dood**; met schermafdrukken.

## De maat van groot Kofara: tools/kofara_maat_test.js

`node tools/kofara_maat_test.js [--shots map]`: The Broken Tower naast klein Kofara op een laptop (looptempo, winkelkamer, Amir in beeld), hetzelfde op een
groot scherm, en of elke tonplek, start en dauwplek op een vloer binnen de map ligt. Zo'n twee minuten.

## De keuze van de spriteset: tools/beeldkeuze_test.js

`node tools/beeldkeuze_test.js`: welke set Automatic kiest per browser, geheugen en scherm, het vangnet (vastloper, traag) en of een eigen keuze blijft staan. Een halve minuut.

## Het vaste beeld: tools/beeldvast_test.js

`node tools/beeldvast_test.js [--kaart dye,toren,ishmul,raid,karavaan,heist,arena] [--shots map]`: op zeven schermmaten is het beeld precies even breed, liggen de
grenzen op dezelfde plek en vult het beeld het venster (op een heel breed en een heel smal scherm: een rand). Ongeveer een halve minuut per map.

## De versiecontrole in de lobby: tools/versiecontrole_test.js

`node tools/versiecontrole_test.js [--shots map]`: een host en gasten met dezelfde, een oudere, een nieuwere en een versie van voor de controle. Bijna twee minuten.

## Groot Kofara: tools/kofara_groot_test.js

Op een telefoon: `node tools/kofara_tel_test.js` tikt door het menu, telt de geladen bestanden en loopt met de joystick de kaart af.

`node tools/kofara_groot_test.js` loopt Stad 26 af: de knop Map, de grens van klein Kofara, door tot de rotswand, via de kraam de galerij op,
en dichtzetten terwijl hij links staat. `--breed`, `--hoog` en `--shots map` mogen erbij.

## De waterkelder: tools/waterkelder_test.js

`node tools/waterkelder_test.js` loopt Stad 31 na: de trap, de deur naar Duka, de straat en terug, het geluid, een ander venster en 404's. Met
`foto <map>` maakt hij schermbeelden. Zie "De waterkelder" in `notities/kelder-voor.md`.

## De winkel: tools/winkel_koop_test.js

`node tools/winkel_koop_test.js fivelives` (of `ishmul`, `raid`, `dye`) loopt de winkel van Duka in Survival solo na: de maat van de bordjes, of er niets over Ready, Leave, Undo
en Buy ligt (drie schermen), de tweede klik op een upgrade, het licht en de deur. Een map erachter bewaart beelden. Ongeveer een minuut per kaart.

## Five Lives: tools/fivelives_test.js

`node tools/fivelives_beeld_test.js [camera|links|rechts|vlakbij|hoek]` kijkt of de camera doet als in Ishmul en of elke soort vijand eerst het beeld in loopt voor hij aanvalt.

`node tools/fivelives_survival_test.js deel 1` tot `deel 4` loopt de kaart Five Lives in Survival solo na: de put, elke soort, de winkel, negen rondes, game over.

`node tools/fivelives_test.js` loopt Stad 38 na (met `STAD=33` ervoor de eerste versie): de takel, de lagen zonder E, het luik, de ingangen, de chaser en de rondes. `deel 1` tot `deel 4` mogen
tegelijk, `foto <map>` maakt schermbeelden. Zie `notities/fivelives.md`.

## De nieuwe kelder van Kofara: tools/kelder_kofara_test.js

`node tools/kelder_kofara_test.js` (ongeveer een halve minuut): begint Stad 29 onder aan de trap, klinken de acht stemregels een keer en op volgorde, loopt de rat al zijn
routes, kun je praten (niet midden in een gesprek), kom je de trap op en weer naar binnen, en houdt Stad 24 de oude kelder? Ook Kivuli bij de poort: hoe vaak, de knop en wie ernaar mag vragen (samen: `mptest.js --dc --spelers 2 --kaart dye --deel poort`). Met `foto <map>` schermbeelden van 1920x1080.

`node tools/kelder_coop_test.js [deel] [map] [--toren]` (een tot drie minuten per deel): dezelfde kelder in Survival, met de verdeling van Kivuli, Jeradi en Jalusi (`zak`, `kelder`, `hof`, `boven`, `poort`) en de fakkel in de hoek (`fakkel`).

## The Dye Court: tools/verfhof_test.js

`node tools/verfhof_test.js` (ruim een minuut; `lopen`, `links`, `luifel`, `kamers`, `kelder` of `speer` voor een deel): loopt Stad 24 af en meet elk beeld of Amir op de looplijn
staat (geen zweven, geen schok), springt van het kistje via de luifel naar de straat (ook op een traag toestel), gaat bij Duka en Bibi Shani naar binnen, kijkt of het volk
rondloopt, en gooit de speer vanaf de trap, de brug en de hof en haalt hem weer op. Met `foto <map>` maakt hij
schermbeelden van 1920x1080 bij dag, avond en nacht.

## De haven van Kofara: tools/haven_test.js

`node tools/haven_test.js` (`lopen`, `springen` of `deuren` voor een deel) loopt Stad 27 af: de trappen, de steiger, de route over de boot en de kraam, een worp,
de vier deuren en de sluis. Met `foto <map>` maakt hij schermbeelden van 1920x1080 bij dag, avond en nacht.

## Het schildduel: tools/schildduel.js

Speelt het gevecht tegen de schildbandiet in het echte spel met een paar speelstijlen (stilstaan, blind
steken, geduldig ontwijken en straffen, onder de sprong door, en een "mens" met reactietijd), en meldt per
potje hoe lang het duurde, hoe vaak Amir geraakt werd en in welk stuk van zijn aanval Amir hem raakte. Draai
het na een wijziging aan de getallen in `SCHB`. `--reactie 0.3` zet de reactietijd van de mens, `--breed 1280
--hoog 720` het scherm (standaard kleiner, en daar is ontwijken makkelijker), `--fotos map` maakt
schermafdrukken op vaste frames van de sprong.

`node tools/steek_plek_test.js` meet per frame van de speersteek waar Amirs hoofd en voorste voet getekend staan, links en
rechts (`STEEK_STAP`). `--oud` zonder de schuif, `--map <map>` bewaart de beelden van oud en nieuw voor een filmpje.

## De poorttest: tools/poorttest.js

Speelt Maker-grids met poorten in het echte spel door, op vaste virtuele tijd zoals de speelrobot: elke vijandsoort uit
een poort, poorten op de grond, op een mesa, op een zwever, op het dak van een gang en op de gangvloer, het hek, de regie
met en zonder regiepunt, twee poorten, een zegel dat masker en poort tegelijk opent, een zegel ver van de poort, de dood
en de herstart, en de controle van de Maker. Per scenario OK of FOUT, met (info)-regels over waar en op welke hoogte elke
vijand verscheen. Draai hem na een wijziging aan de poort, het hek, de regie, de spawner of `mkNaarLevel`.

```
node tools/poorttest.js                 alle scenario's (ruim tien minuten)
node tools/poorttest.js --alleen gang   alleen de scenario's waarvan de naam dit bevat
node tools/poorttest.js --shots map     een schermafdruk per scenario
```

## De Play Points Shop: tools/ppshop_test.js

Past, koopt (met een nagebootste Sheet), loopt langs de tabs en de toetsen, opent de shop vanuit het hoofdmenu en de lobby, en speelt drie levels om te zien
of je outfit in single player meegaat. Draai hem na een wijziging aan de shop, `PP` of `broekNu`: `node tools/test.js shop`.

## Een deur bij elke uitgang: tools/binnendeur_test.js

Loopt de kamers van Duka en Bibi Shani langs in Kofara, The Raid en Stad 24 en kijkt of E bij de deur naar buiten brengt en of die deur dan openstaat. Met een map erachter maakt hij schermbeelden.

## De outfits op kleur: tools/kleur_test.js

Begint een potje met een outfit, tekent elk frame dat Amir kan tonen en speelt even met de toetsen; een frame zonder outfit is FOUT. Delen: `stok`
(ook ontwapend), `tweede` (een nieuw potje na een koop), `speer` (vier soorten), `torch`, `sandbox`, `arena`, `gates`, `traag` (late kaarten en een korte poort) en `vast` (kaarten die niet
komen: Try again en Play anyway) en `val` (alleen de val komt niet: het spel begint vanzelf). Draai hem na nieuwe frames van Amir, een nieuwe outfit of een wijziging aan de laadpoort. Online meldt `tools/mptest.js` de teller.

```
node tools/kleur_test.js --deel stok,speer
node tools/test.js kleur                    alles, naast elkaar
```

## Preparing weapons: tools/wapklaar_test.js

Koopt een wapen en schrijft elk beeld op: tot Equipped het oude wapen, daarna in een keer het nieuwe, geen frame zonder outfit. Delen: `winkel`, `wacht`
(beelden die niet komen), `vecht` (Kovu midden in een ronde), `torch`, `speer`, `sandbox`, `vooruit` (de stokken alvast in huis, `WAPV`). Hoe lang het duurt op een
tragere lijn: `node tools/wapklaar_meet.js`. Met twee spelers: `node tools/mptest.js --wapen --cb --spelers 2 --stokken gast`
(of `--vuur gast`). Alles samen: `node tools/test.js wapen`.

## offline_test.js: de offline-download zonder testlevels

`node tools/offline_test.js` (ongeveer 40 s) loopt met een tester alle gewone levels, het Kill Book en de arena langs en geeft een
FOUT als het spel iets vraagt uit `alleenTest` (`offline-assets.json`); hij kijkt ook of de telling per rol klopt. Draai hem na een
wijziging aan `ALLEEN_TEST` of aan `voorDeel` in `sw.js`. Zie `notities/assets.md`, "Zonder de testlevels".

## De arena-download nameten: tools/arena-assets.js

Speelt de Arena modus van de sandbox in Chromium (zonder service worker, zodat elk verzoek zichtbaar
is) met alle twaalf soorten aan, de elite, de dolk en de Duinwacht aan, Amir onsterfelijk en een
hoog tempo, en noteert elk bestand dat het spel opvraagt (png, jpg, mp3, json). Daarna vergelijkt
hij die met de arena-set in `offline-assets.json` (de basis `delen.arena` plus de `soorten` die
aan staan, uit `ARENA_MAPPEN` en `ARENA_SOORTEN` in `gen-offline-manifest.py`), met dezelfde keuze
tussen de grote en de kleine set als `voorSet` in `sw.js`. Een bestand dat het spel vraagt en niet
in de set staat is FOUT (offline zou het ontbreken); een 404 is LET OP. Wat het menu voor de start
van de arena voor zijn levelkaartje laadt (vijandframes uit `laadLevel`) is LET OP, geen FOUT: dat
hoort niet bij de arena. Hij meet standaard allebei de spritesets, na elkaar.

```
node tools/arena-assets.js                 standaard 45 seconden spelen, groot en klein, alle soorten
node tools/arena-assets.js --soorten schildman
                                           alleen deze soorten aan (sleutels uit SB_ARENA_SOORTEN), en dan
                                           is de verwachting de basis plus die soorten, zoals de knop ze ophaalt
node tools/arena-assets.js --duur 90       langer spelen
node tools/arena-assets.js --beeld klein   alleen de kleine set
node tools/arena-assets.js --toon          ook alle opgevraagde bestanden tonen
```

Draai hem na een wijziging aan `ARENA_MAPPEN`, aan de arena-modus of aan wat `startSandbox` laadt.
Hij vond zo dat `enemies/bandiet_duin/` in `KLEIN_FAM` ontbrak (een telefoon haalde de grote frames)
en dat het gras en de hut hun kleine versie oversloegen.

## De notitietest: tools/notitie_test.js

`node tools/schild_speer_test.js [map]`: je speer in de borst van een dode schildbandiet blijft van jou: geen dubbele Ardhi's Reach, Pathfinder of Shield Piercer, en geen speer kwijt na twee worpen.

`node tools/mptest.js --schildspeer --spelers 2 --cb --kaart dye`: hetzelfde in Co-op: een gast gooit hem dood, de host houdt zijn speren en de gast krijgt de zijne terug.

`node tools/speer_terug_test.js [map]`: de designerknop Give spear back en het lichtje boven een losse speer in The Raid.

`node tools/beginwapen_test.js [map]`: het vinkje van de designer in Survival solo, beginnen met Kovu of Golden Opportunity (`mpcBeginWapen`).
`node tools/zekerdrop_test.js`: de vinkjes dat Veteran's Axe en Brother's Blade zeker vallen, alleen voor de designer (`mpZekerVink`).

`node tools/notitie_test.js [map]`: de notities van de designer en de testers met een schermafdruk (T, Shift+T, de knop, plakken, een volle wachtrij, tijdens de auto-run) en het Apps Script uit
`notities/designer-notities.md`, tegen een nagemaakte Sheet en Drive. Er gaat niets naar de echte Sheet.

`node tools/opname_test.js [map]`: de opname van de laatste 15 seconden (vinkje, Shift+T, pauze, schuif, versturen, uitlezen, kosten per beeld). Draai
hem niet naast een andere browsertest. Uitlezen: `python3 tools/opname_lees.py cel.txt --terug`, zie `notities/designer-notities.md`.

## De voorbeelden op het laadscherm: tools/wijk_slagen.js

`node tools/wijk_slagen.js` maakt de stroken van de lage en de hoge zweep (`nieuw.slagen`, zie `notities/achterbuurten.md`). Daarna `gen-offline-manifest.py`.

## De eigen toetsen: tools/toetsen_test.js

`node tools/toetsen_test.js [uitmap]` kiest met echte toetsaanslagen andere toetsen in Settings (wisselen, erbij, weghalen, bewaren) en kijkt in straat 1
of Amir ernaar luistert, of de oude toetsen niets meer doen en of de toetsnamen in beeld kloppen (notities/toetsen.md).

## De taaltest: tools/taal_test.js

`node tools/taal_test.js [uitmap]` zet het spel op Nederlands, opent elke straat van The Back Streets, de les met The First Knot,
de gids en The Snake Pit, en meldt elke zin die nog Engels is, een toetsje mist of buiten zijn vak loopt. Ook wisselen van taal tijdens het spel. Draai hem na een nieuwe of gewijzigde tip.

## De makertest: tools/makertest.js

Laadt de Maker nieuwstijl in Chromium, zet er een proefgrid in waar alles op staat (een gat, een
gang met treden, een mesa, een zwever, een muur door de grond, sneeuw, elk voorwerp, een masker,
een zwarte cel en een vrije vorm) en doet wat een maker doet: exporteren en weer inlezen, het grid
naar een spel-level vertalen, rijen invoegen en weghalen, verkleinen, snel schilderen, een
rechthoek trekken, een breed voorwerp aanklikken, ongedaan maken en opnieuw, de vijand-knoppen,
de controle, de Test starten en teruggaan, en de autosave. Het proefgrid gaat als spel-level ook
door `levelcheck.py`. Elke stap meldt OK of FOUT, en aan het eind staat wat er in de console
stond. Hij verandert niets aan het spel. Zie `notities/maker.md` voor de Maker zelf.

```
node tools/makertest.js                alle controles
node tools/makertest.js --alleen rij   alleen de controles waarvan de naam dit bevat
node tools/makertest.js --shots map    daarna een schermafdruk van de Maker en van de Test
```

## Lege stukken in de achtergrond van Kofara: tools/kofara_verte_test.js

`node tools/kofara_verte_test.js [--kaart toren | --stad24] [--scherm 1280x800] [--stap 120] [--foto <map>]`: kleurt het effen vlak onder de verte fel paars, zet
Amir op de hele straat op elke hoogte en telt wat er van dat vlak te zien is. Draai hem na een wijziging aan `VHA` (`notities/verfhof.md`).

## Lucht tussen de huizen: tools/stadlucht.js

Met `stad.achterTot` houden de rijen huizen in de verte op een grens op, en links daarvan is lucht (Ishmul). Dit
script laadt elk level met `achterTot` (ook de Co-op maps, of een level uit de Maker) in Chromium, loopt de camera in
stappen van 40 over de hele straat en kijkt per beeld of er tussen de linkermuur van de stad en de rand van de verte
(`stadAchterRand`, met de camera van dat beeld, `stadAchterCam`) een stuk in beeld is dat geen huis aan de straat dekt.
Dat is lucht waar de stad hoort, en dan meldt hij FOUT. Hij rekent met de zoom (`stadAchterZoom`): de verte staat buiten
de zoom, de huizen aan de straat erin. Hij meldt ook FOUT als de rand van een rij huizen in de verte in een stap verder
springt dan de camera schoof (`stadAchterRijen`): dan verdwijnt of verschijnt er een huis in een keer. Elke rij
houdt op bij een vast huis (`stadAchterRanden`), dus die rand schuift gewoon met de rij mee. Draai hem na een
wijziging aan `stadAchter`, `STAD.rijen` of een level met `achterTot`.

```
node tools/stadlucht.js                    alle levels met achterTot, op vier schermen
node tools/stadlucht.js Ishmul             alleen de levels waarvan de naam dit bevat
node tools/stadlucht.js level.json         een level uit de Maker (Spel-JSON)
node tools/stadlucht.js --schermen 1280x720
```

## Martine meten: tools/martine_meet.js

Speelt de quest van Martine in Test 111 als designer en meet per stuk de beeldtijd, de beelden boven 50 ms, de filters die
de F9-meter slow noemt en haar geheugen; daarna een ander level (haar geheugen moet dan 0 zijn). `--dood` sterft in de
droom, `--basis` meet dezelfde kelder zonder haar, `--shots map` schermafdrukken. Uitleg en de laatste getallen:
`notities/martine.md`. Haar loopsnelheid per beeld meet `tools/martine_voet.py` (zie `notities/assets.md`).

## De rooktest: tools/rooktest.js

Laadt het spel een keer in Chromium en speelt elk level uit de testreeksen een paar seconden (naar links, sprintend,
levens komen terug). Meldt per level FOUT bij een pageerror, een fout in de console of een 404, en anders OK. Zo zie
je na een grote wijziging in een kwartier of er ergens een level stuk is gegaan. Geen netwerk of geluid: die meldingen
filtert hij weg (`RUIS`).

```
node tools/rooktest.js                 alle testreeksen
node tools/rooktest.js "Stad"          alleen de levels waarvan de naam dit bevat
node tools/rooktest.js --duur 12       zoveel seconden per level (standaard 8)
```

## The Blind Strike uitspelen: tools/blindstrike_test.js

Speelt de tutorial The Blind Strike (TUT_4) uit met een simpele speler in Chromium, op vaste 60 fps: de blind sweep en
de rol-worp op de oefenpop, het reageren op de roep van de gids, de combo en de proefbandiet, tot onder de toegangspoort
door. Meldt per station wanneer de gids verder ging en wat hij riep. FOUT als hij ergens 60 s blijft hangen, of bij een
fout in de console of een 404. Draai hem na een wijziging aan de rol, de rol-worp, de stofveeg of de bandiet.

```
node tools/blindstrike_test.js               uitspelen
node tools/blindstrike_test.js --fout        bij de proef eerst een steek en een rol-worp zonder stof (moeten afketsen)
node tools/blindstrike_test.js --shots map   een schermafdruk bij elk station
node tools/blindstrike_test.js --over        de perfecte worp overslaan met E
node tools/blindstrike_test.js --debug       elke seconde de stand
node tools/blindstrike_test.js --oefen 0     Practice your skills, oefening 0 tot en met 6: drie keer goed, dan E terug naar de lijst
node tools/fcproef_test.js 0                 Test 116: Full Circle op de bandiet (0) of de schildbandiet (1), drie keer raak
node tools/leer_test.js                      de kaart van een nieuwe ability in de lessen, en zijn vak dat er pas daarna is (Engels en Nederlands)
node tools/blindstrike_test.js --vanaf 11    de bandiet die eerst moet missen (Full Circle) en de proef; --fout en --over werken daar ook
node tools/blindstrike_test.js --vanaf 8 --tot 10   alleen deze stations; delen naast elkaar is sneller (tot 7, 8-10, vanaf 11; niet vanaf 12, dan is de gids nog niet bij de poort)
```

## Andre spelen nakijken: tools/andre_test.js

`node tools/andre_test.js [uitmap] [basis|links|rechts]` (standaard alles en `/tmp/andre`) start Stad 19, kijkt of Amir zonder de knop gewoon loopt,
kiest Play as Andre en speelt elke animatie via de toetsen (lopen, rennen, pak heen en terug, de vier acties, de duw met
de lage sprong, het doorschieten en het stof, de korte en de hoge sprong, met de wapens in de hand en op de rug en uit het rennen, met een grens op hoe lang
de afzet en de landing duren, en welke geluiden er klinken), de testhulp (P, punt, [ ]) en terug naar Amir, en daarna Test 112 (meteen Andre, geen arenameester, de legenda, met W
op de looprand en met twee keer S terug) en de drie richels van Stad 19, met schermafdrukken.
De delen `links` en `rechts` spelen de vijf mace-slagen in Test 112 naar die kant: de stap tegen `rootX`, het omdraaien van `slag4` (los en
uit de duw), de hoogte van `slag5`, de camera, het geluid en een schermafdruk op het raakmoment. De drie delen kun je naast elkaar draaien.
Meldt OK of FOUT per stap en elke 404. Zie "MVP in de arena" in `notities/andre.md`.

## De arena met twee lagen: tools/bres_test.js

`node tools/bres_test.js [uitmap] [--deel klim|1|1k|2|2k|zak]` speelt Stad 19 met echte toetsen: de knoppen Breach en Rubble, via de
richels omhoog, over de looprand, door de bres omlaag, er rennend overheen, en de knikkerzak. De delen mogen naast elkaar draaien. In
Co-op: `node tools/mptest.js --arena --lagen --spelers 2 --cb`. Zie "Twee lagen" in `notities/multiplayer.md`.

## Andre opnieuw bakken: tools/andre_bak.js

`node tools/andre_bak.js controle` kijkt of de tool de frames van Andre nog precies zo bakt; `node tools/andre_bak.js - slag1,slag2`
bakt alleen die animaties; `node tools/andre_bak.js [uitmap]` bakt alle frames opnieuw uit de losse lagen (het lijf overal even groot, `MAAT`) en werkt `andre.json` bij. Uitleg in
`notities/andre.md`, "Opnieuw bakken".

## De GPU-crashtest: tools/gpu_crash_test.js

Bootst na wat een Chromebook met 4 GB overkomt als het geheugen van de videochip volloopt: laadt een level, laat de
grafische kant van Chromium crashen (`Browser.crashGpuProcess`) en maakt een schermafdruk ervoor en erna. Wat na de
crash ontbreekt stond in een doek op de chip (zie "Weg na een herstart van de chip" in `notities/chromebook.md`). Heeft
een venster nodig, dus via xvfb.

```
xvfb-run -a node tools/gpu_crash_test.js                 Ishmul, Chromebook-profiel aan
xvfb-run -a node tools/gpu_crash_test.js STAD_20 --uit   een ander level, profiel uit
```

## Nakijken zonder testsuite

Een filter op een plaatje mag gewoon (`ctx.filter`): een kleurfilter bakt het spel zelf een keer (zie "de filterbak"). Zet
alleen nooit elk beeld een blur of drop-shadow op een sprite; bak die zelf een keer, en kijk in de meter (F9) of `slow`
bij de regel filters op nul blijft.

Beweegt iets op een eigen klok die trager is dan het tekenen (een opgenomen spoor, een animatie op 30 fps die ook
de positie bepaalt), dan interpoleer je de positie tussen twee beelden, anders staat het om het beeld stil en springt
het dan (de gids van The First Hunt schokte zo naast Amir). Meet het na: de verschuiving per getekend beeld hoort
gelijkmatig te zijn, net als bij Amir.

## De documentatie nakijken: tools/docscheck.py

```
python3 tools/docscheck.py                       alles nakijken
python3 tools/docscheck.py --tegen origin/main   ook: ging de documentatie mee met de code op deze branch
```

Hij geeft ook een FOUT als een plaatje, geluid of json veranderde (ook als je een oude versie terugzet) en `offline-assets.json` nog de oude hash
heeft (`check_lijst`). Dan houdt `sw.js` het goede bestand voor een verkeerd bestand en blijft de speler het oude zien, ook na verversen. Zo
bleef op 23-12-2026 de verkeerde ren van de vuurspuwer staan. Oplossing: `python3 tools/gen-offline-manifest.py`.

FOUT: een verwijzing naar een notitie die niet bestaat (een notitie op een andere branch noemen mag, met het woord
branch op dezelfde regel), een em-dash, of een CLAUDE.md van meer dan 130 regels. LET OP: een codenaam uit de index die
niet meer in de code staat, een notitie waar geen overzicht naar verwijst, of code die veranderde zonder CLAUDE.md,
README.md of notities/. Dezelfde check draait als Stop-hook van Claude Code (`--hook`) en bij elke pull request op GitHub.

Hij kijkt ook een ding in de code na: de laag van de vondsten. Staat er in de tekenlus tussen `vondstenTeken` en Amir iets dat
niet in `NA_VONDSTEN` staat, dan is dat een FOUT: decor daar dekt een item op de grond af (`notities/tassen.md`).

## Het amulet om Amirs hals: tools/amulet_dragen_test.js
`node tools/amulet_dragen_test.js [map] [frames,mkuki,stokken,vuur]` (zo'n 80 s, alles tegelijk): elk van de 665 frames uit het spel naast de
proefpagina (0 px verschil), de gloed nooit over een arm of stok, elke outfit en winkelstok, en in de sandbox Equip, Take off, alle standen
en bewegingen, versteend, de val en geen trage filters. Deel `vuur` is Torch: elk beeld met en zonder
amulet, elke outfit en fakkel, `AMU_VUUR`, beide kanten op. Samen: `node tools/mptest.js --amuletdragen --stokken gast --spelers 2`, Torch met `--vuur gast --deel vuur`.
Draai `mptest.js` niet naast twee andere proeven: dan komen plaatjes te laat binnen (504 uit `sw.js`) en is het potje zo voorbij.

## Past een item in de stijl: tools/stijlcheck.py

Meet een nieuw item (of een Grok-vel op wit met `--los`) en legt het naast de kernfamilie van items
(`KERN` in het script): de contourlijn, verzadiging, warmte, rustige vlakken en contrast. Per meting de plek binnen de
familie (0 = het laagste kernitem, 1 = het hoogste) en "ok" of een woord als "te kaal" of "te warm". `--reeks` waarschuwt
als de items van een reeks (tassen, amuletten) dezelfde hoofdkleur hebben; `--plaat` maakt het plaatje met de drie vaste
stijlvoorbeelden boven en het nieuwe eronder.

```
python3 tools/stijlcheck.py nieuw.png --plaat check.png
python3 tools/stijlcheck.py grok_vel.jpg --los --reeks --plaat check.png
python3 tools/stijlcheck.py --familie items/bommer/bommer.png     toont ook het bereik van de familie
```

Wat het vangt en wat niet (getest 20-12-2026): de platte winkelknoppen, de cartoonbom en het platte leeuwenmedaillon
vallen eruit; de roze Bennu-veren en de eerste, te realistische tassen voor Shani komen er wel door. Modern, schuin of
fijne bontharen ziet het niet: bekijk dus altijd ook het plaatje. Het oordeel is een hulp, geen poort.

## De vuurspuwer: tools/vuurspuwer_test.js

`node tools/vuurspuwer_test.js [map]` speelt in de sandbox elke actie van de vuurspuwer met de echte toetsen tegen een vijand en
kijkt of slokken, schade, branden, embers en de vuurmuur kloppen; met een map ook afdrukken. Exitcode 1 bij een misser. Zie `notities/vuurspuwer.md`.
Hij wacht op de klok: op een trage computer missen blast, gebrand, embers en lont soms zonder dat er iets stuk is.

`node tools/vuurgeluid_test.js [1 tot 6, of sandbox]` kijkt of elk geluid van de vuurspuwer een keer per aanval speelt, op het goede
moment, en zwijgt bij een treffer. Zonder deel duurt hij een paar minuten.

`node tools/vuurcity_test.js [map] [kaart] [deel]` speelt hem in City Survival vanaf de lobby: waar de knop staat, de kit, elke vijandsoort, de hoogte van de klap, een ton, de winkel,
echte rondes, en geen highscore. Kaart: `raid` (standaard), `dye` of `ishmul`. Duurt een paar minuten. Deel `trap` (altijd Ishmul) meet het vuur van de backjump op de
opstapjes tegen dat op de vlakke grond: breedte, hoogte per trede, schade, de rol, de stoot, de hete kooi, mega en het Co-op-bericht, en waar het landt: laag, van hoog en op de stenen brug.

`node tools/mptest.js --vuur gast --spelers 2` speelt hem samen: de lobby, zijn beelden, vlam en spuw bij de anderen, en zijn treffers, verkoolde grond,
stoot en kills bij de host. Ook `host` of `host,gast`; `--deel vuur`, `kit`, `soorten` of `trap` (het vuur op de opstapjes van Ishmul) voor een deel. Eén tegelijk, met `--cb` past er een tweede naast.

`node tools/uitzicht_vooraf_test.js [ishmul|dye|toren]` (een minuut per map) kijkt of het uitzicht van na een wissel (dag, nacht) in de winkel al klaargemaakt
wordt (`VW`), ook bij een gast, of er bij de wissel niets meer te bakken is, en of het beeld gelijk is aan de oude weg.

`node tools/vuur_licht_test.js [--cb] [--shots map]` (een halve minuut) kijkt of hij licht blijft: zijn bijgesneden beelden en schaduwen gelijk aan een
vol doek, het geheugen van zijn doeken, geen hapering bij de Blast, ook niet na 12 s rust, en de vooraf klaargemaakte vlam (`VL.bak`) gelijk aan de opgebouwde. `--cb`: met het Chromebook-profiel.

`node tools/vuurkooi_test.js` (een halve minuut) zet hem in City Survival tegenover de kooiman: de kooi in zijn open moment, zijn slag afbreken, het vuur, de hete kooi
(`KOOI_HEET`) en wat de tester-log van de fakkel telt. `--deel oud` of `heet` voor een deel, `--shots map` voor beelden. Niet naast een zware test: de tijd tot zijn volgende slag is echte tijd.

`node tools/fosfor_zwaai_test.js [uitmap]` (een halve minuut): de lage zwaai op drie Stoneglows doodt de dichtstbijzijnde en ketst af op de andere, ook met de stokken.

`node tools/chaser_klim_test.js [uitmap]` laat de chaser in straat 3 van The Back Streets achter Amir aan klimmen en weer naar beneden springen, in vaste stapjes (een halve minuut).

`node tools/chaser_lucht_test.js` duwt en verdooft de chaser midden in zijn galerijsprong en klimsprong (de schouderstoot van Torch met de echte toetsen, daarna in
vaste stapjes de stoot, de duw en het mes op tien momenten): hij moet altijd neerkomen op zijn plek en te doden zijn. Standaard op Ishmul met Amir op de brug, `--kaart dye` voor The Dye Yard. `--html bestand` speelt een andere `index.html`, om een oude versie na te spelen; `--shots map`.
`node tools/iluvatar_test.js` (anderhalve minuut op een vrije machine) gaat elke regel van Ilúvatar torch na, met echte kills: de winkel, de knikkerzak, de kills per ronde, wat telt, de klok en
wanneer hij stilstaat, treffers, het glijden, volle levens, doodgaan, een nieuw potje, de balk die blijft staan, en de sandboxknop. `--deel regels`, `beeld` of `sandbox`; `--shots map`
maakt afdrukken op dubbele scherpte. Co-op: `mptest.js --vuur host,gast --spelers 2 --deel winkel`.

`node tools/vuurbasis_test.js [map]` legt Torch in The Clay City en The Ember Road naast die in Survival (regel 22): kit, kalebas, winkel, outfit en Momentum.

`node tools/kalebas_test.js` gaat de kalebas van Torch na (`KAL`): slokken, Duka, Undo, de Dew Gourd, Brighter Burning Oil (`olie`), het uiterlijk per stap en de fonteintjes per kaart. `--deel regels`, `olie`, `beeld`, `kamer`, `dye`, `ishmul` of `raid`; `--shots map`.

`python3 tools/logkijk.py log.csv` vergelijkt de kits uit de tester-log, met `--lag` waar het hangt en trager wordt: zie `notities/testerlog.md`.

`node tools/vuurslag_elite_test.js` (een minuut) laat Torch tik en klap slaan op een vechtende N'ondo en Reina en telt wat raak is.

`node tools/vuurstoot_elite_test.js` (40 seconden) geeft elke elite en baas een schouderstoot van Torch: een treffer van 1, geen verdoving of duw, en de bandiet ernaast wel.

`node tools/vuurreinier_test.js` (twee minuten) slaat Reinier in City Survival met tik en klap, van drie afstanden, aan beide kanten en met elk van zijn antwoorden, en meet het
bereik van beide slagen op een bandiet.

`node tools/vuurkit_test.js [map]` doet hetzelfde voor de tweede kit (Vuurkit: ontwerp), maar wacht op de toestand van het spel, en kijkt of de
knoppen van de derde kit (Mwenge 11), de vierde (Mwenge 12) en de vijfde (Mwenge 13) werken.

`node tools/vuurdak_test.js [map] [--deel kofara|raid|klei|muurtje]` meet of het vuur van de backjump op de straat ligt, naast en op een rieten dak, een luifelkraam en een springdoek, en naast de
galerij en een balkon; staat Torch erop, dan hoort het op de planken te liggen (Kofara, The Raid, The Clay City 1). Een paar minuten.

`node tools/vuurlevels_test.js [map] [nummer]` speelt de levels Mwenge 1 tot en met 13, of een ervan. Mwenge 11 draait in drie vensters tegelijk:
de charges en de tang, de stoot, en elke upgrade aan en uit. Mwenge 12 in drie: de schouderduw (uit en aan, ook na de rol door vuur: wie meegaat, hoe ver, hoe lang verdoofd), Mega scorched (lengte, duur, schade per tik, geen nieuwe versterking, geen
stapeling, zonder tweede punt, een bandiet die er helemaal doorheen loopt, `slow` in de meter, en de afdrukken `twaalf_*.png`) en Momentum (de tijden met en
zonder, een derde combo, en weg na een misser, een treffer of 3 s).
Mwenge 13: het kluitje (met en zonder vuur), de hele kring van backjump, duw, rol en duw terug, de charges, Momentum, de spuw bij te vroeg, kort en lang vasthouden, de kruisboog in je rug, en het inademen op `dertien_*.png`. Ook zes vijanden binnen bereik: precies 4 mee.

De upgrades uit de winkel en de Impundulu Seed: `node tools/vuurcity_test.js [map] raid winkel` (solo: elke upgrade los en samen, de prijzen, Undo, een nieuw potje, driemaal doodgaan met het zaad, de winkelkamer)
en `node tools/mptest.js --vuur gast --spelers 2 --deel winkel` (ook `host`: het kluitje, de verdoving en het vuur bij de host, het zaad in de goede kleur bij iedereen). Van `mptest.js` past er een tegelijk in het geheugen.

## Zes dingen uit de testlog: tools/ronde_eind_test.js en tools/speerles_test.js

`node tools/ronde_eind_test.js [map] --deel rest|kooiman|zaad|flex|dood` in Co-op solo op groot Kofara: de laatste drie vijanden, het goud van de bandieten van een kooiman, het zaad op
een dak, de flex van een teamgenoot en de tas als je dood bent. `node tools/speerles_test.js`: de les van Z en de revive bij een volle tas. Samen: `node tools/test.js testlog --snel`.

## Jeradi: tools/jeradi_test.js

`node tools/jeradi_test.js [map]` (sandbox: wandelen, fluisteren, betrapt, zijn kistje, met zijn rug naar ons, nergens een sprong tussen de
beelden), `node tools/jeradi_solo_test.js [map]` (de lobby, de knikkerzak, Off en alleen spelen) en `node tools/mptest.js --jeradi
--spelers 2 [--kaart raid|heist|dye] [--naKivuli]`. Draai de Co-op-proeven een voor een: twee tegelijk vraagt te veel geheugen.

## Doeken die elk beeld veranderen

Een los doek dat in hetzelfde beeld eerst getekend en dan op het speelveld gelegd wordt, laat de videochip wachten. Zonder videokaart zie je
dat niet; op Toms laptop (2-1-2027, Kofara met Torch, scherp) kostten twee dieren in kooien zo 48 in plaats van 59 beelden per seconde, terwijl
Soepel in plaats van scherp en de lichtlaag weglaten niets scheelden. Bak zoiets een keer per plaatje (`dkDonkerBeeld`). Meten: zet op een echte
videokaart een tekenfunctie even op `() => {}` en vergelijk de beelden per seconde en `LAGM.js`.

## Wat een map kost: tools/ishmul_meet.js

`node tools/ishmul_meet.js` start een map van Co-op Survival (`--kaart ishmul`, `heist`, `dye`, `raid`, `karavaan`) en meet de MB's per
groep bovenop het menu, hoe lang het laden duurt, en per plek de tekentijd bij dag en maan met hoeveel de kleigrond over elkaar
tekent. `--net 100` doet een lijn van 100 Mbit na, `--klein` neemt de kleine set, `--shots map` maakt beelden, en `--root` is een
andere werkmap (een `git worktree` van de vorige versie) om voor en na te vergelijken. Draai hem alleen, anders meet je de
andere test mee. De MB's lees je af op volle snelheid: over een trage lijn vraagt de waakhond (`laadWaak`) plaatjes die langer dan 12
seconden openstaan nog een keer.

De proef van 26-12-2026 (alle vijandsoorten aan, twee rondes): 450 MB werd 320 MB (decor 85,5 naar 21, de spion 73 naar 7,4), en op
100 Mbit was alles binnen na 40 s in plaats van 53. Per beeld scheelt het bij de kleigrond een paar ms, elders niets meetbaars.

## De kleigrond gelijk: tools/kleigrond_gelijk.js

`node tools/kleigrond_gelijk.js [--kaart heist] [--breed 1920 --hoog 1080] [--dpr 1.5]`: zie "Wat onder de strook ligt" in
`notities/grondsoort.md`.

## De levels van de arena: tools/arena_sim.js

Meet de levels van de arena van Ishmul en legt ze naast de rondes van Survival (`notities/arena-levels.md`). Zonder opdracht toont hij de lijst. De levels staan in
`tools/arena_levels.js`, de uitkomst in `arena_levels.json` en `arena_formule.json`; die twee schrijf je niet met de hand.

`node tools/arena_spel.js` zet de levels en de formule in index.html (tussen `arena-levels begin` en `eind`); `--kijk` meldt alleen of ze nog gelijk zijn. Draai hem na
`--maak`.

`node tools/arenalevel_test.js [uitmap] [--deel kies|start|speer|plek|klim|boog|winkel|eerst]` speelt de kaart The Arena met een speler: de kracht per ronde tegen die van de
simulatie, elke eenheid op zijn plek, de chaser over de richels en de bres, de schutter bij de bres, en de winkel. `node tools/mptest.js --arenakaart --spelers 2 --cb`
doet hetzelfde met een gast erbij.

## De winkels vooraf klaar: tools/kamer_klaar_test.js

`node tools/kamer_klaar_test.js [--kaart dye|ishmul|raid]` (ruim een minuut): speelt solo Co-op, laat de browser de plaatjes vergeten en loopt na ronde 3 en 6
bij Duka en Bibi Shani binnen. Alles moet klaarstaan, binnen wordt niets meer gemaakt en het eerste beeld blijft onder 250 ms. Zie "De kamers vooraf klaar" in `notities/kamers.md`.

## De camera in de lessen: tools/les_camera_test.js

`node tools/les_camera_test.js [--shots map]` (ruim een minuut): in The First Hunt en The Spear staat de gids op elke wachtplek en Amir 500 tot
1900 achter hem, in een laptopvenster; Amir moet overal minstens 100 van de rand van het beeld blijven (`mentorCamKlem`).

## De vraag na een traag potje: tools/traag_test.js

`node tools/traag_test.js` (een halve minuut; `--shots map` bewaart beelden): de vraag komt alleen na minstens een minuut met veel trage beelden, een keer
per apparaat, niet met het profiel al aan; Ja zet het profiel aan en herlaadt.

## Fullscreen bij de start: tools/fsstart_test.js

`node tools/fsstart_test.js` (een halve minuut): standaard fullscreen bij de eerste klik, en een eigen keuze (Never, Ask) blijft staan. In een testbrowser
(`navigator.webdriver`) staat fullscreen bij de start uit; deze test zet dat zelf aan.
