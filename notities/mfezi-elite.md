# De Mfezi als elite

De zeldzame cobra, als elite tabaksbruin met zwarte banden (de gewone Mfezi uit Test 119, `MFEZI`, staat in `notities/slangen.md`) als elite, geen baas (regel 12). In het spel sinds
31-12-2026 in **Mfezi: Test 1** en **Mfezi: Test 2** (Elite tests, eigen map, `MFEZI_1`, `MFEZI_2`), op verzoek van Tom. Test 1 blijft zoals hij is. Nog niet in Survival, Co-op, de sandbox, de Maker of het Kill Book.

## Hoe het in de code zit

`MFE` (getallen en schuiven), `makeMfeziElite`, `mfeStap` (haar gedrag, `s.doe`), `mfeSpuw`, `mfeSpuug`, `mfePlasLeg`, `mfeFxStap`, `mfeRaak`, `mfeLijf`, `mfeTeken`,
`mfeGrondTeken` (gat, bobbel en plassen, onder Amir) en `mfeLuchtTeken` (vliegend gif). Ze staat in `reinieren` met `s.br: 'mfezi'` en komt binnen via de haken van
Brinta (`updateBri`, `briRaak`, `briLijf`, `briTeken`), dus alle wapens raken haar vanzelf. Afstanden en snelheden in Amir. `s.st`: `'vecht'` (raakbaar) of `'vlucht'`.

- **Uit de kruik**: binnen 5 Amir schudt de kruik, ze komt op, dreigt met een paar losse druppels (die raken niets) en kruipt eruit. Pas raakbaar als haar kop op straat is.
- **Opjagen**: ze kruipt achter je aan tot 1,9 tot 3,1 Amir (knikkerzak) en spuwt dan. Na 2,6 s kruipen spuwt ze hoe dan ook.
- **Altijd twee keer spuwen** (Tom): laag en snel, of hoog met een trage boog; vier combinaties, en twee dezelfde verschillen in snelheid en afstand. De tijd ertussen
  wisselt ook. Raak kost een leven. Over laag spring je heen, voor hoog loop je weg. Ze bijt niet (Tom).
- **Het gif blijft liggen** (idee van Tom): 7,5 s een bubbelende plas, daarna een brandplek. Erin staan of erdoor lopen kost een half leven, eroverheen springen kan.
  Hooguit drie tegelijk: bij een vierde droogt de oudste op. Raakt het gif je zelf, dan komt er geen plas.
- **Ook de kruik geeft plassen** (Tom, 1-1-2027): twee van de losse druppels uit de kruik (`d.plas`) laten een kleinere plas na (`MFE.plas.klein`), zodat je meteen ziet wat haar gif doet. In de lucht raken ze niets.
- **Gifdamp** (Tom, 1-1-2027): elke plas heeft een lage waas en pluimen die omhoog kringelen (`mfeSliert`, vier plaatjes die een keer klaargezet worden; `mfeDamp` met `sl`). Het is alleen beeld. Bij Simple graphics minder dan de helft van de pluimen.
- **Vuur houdt het gif tegen** (Tom, 31-12-2026): elke spuw van Torch en de backjump verbranden het gif in de lucht als de vlam het raakt (`vsBrandWeg`), en dan
  komt er ook geen plas. Een plas die er al ligt blijft liggen.
- **Geraakt** (`raak`, Tom 31-12-2026): haar kop slaat achterover, dan krimpt ze ineen met de bek dicht en de ogen dichtgeknepen, trilt even, en schiet boos terug.
  Duurt 0,7 s (was 0,43), dus ze ligt per treffer een kwart seconde langer stil. Alleen als ze kruipt of stilstaat: tijdens het spuwen gaat ze door, en bij de derde treffer duikt ze meteen.
- **Vluchten**: na drie treffers duikt ze de grond in. 1 tot 2,2 s later bolt de straat op (0,55 s) en schiet ze daar omhoog, voor of achter je, 3,5 tot 4,9 Amir weg
  (`mfeKiesPlek`: vlak, geen gat of trede, binnen `level.mfeVeld`). Een treffer meer dan drie telt niet door, dus ze komt altijd twee keer terug.
- **Verslagen** na negen treffers: ze strekt zich, sist en verdwijnt in de grond. Geen doodsanimatie (Tom).
- Het paneel **Mfezi: tune** (`level.mfeTune`) heeft een schuif per getal. Bovenaan **Everything she does: % faster** (`sneller`, 0 tot 25 in stappen van 5, `mfeTempo`): kruipen, waarschuwen, aanvallen, pauzes, de
  grond in en uit en haar gif in de lucht, alles samen. Plassen drogen gewoon op tijd op. Staat op 0 tot Tom een stand kiest. Alle getallen zijn een eerste gok van Claude.

## Test 2: staartzwiep en dreiging (`level.mfeTwee`)

- **Staartzwiep** (`mfeZwiepBegin`, `mfeZwiepStap`, `MFE.zwiep`): `s.dicht` telt hoe lang je binnen 1,25 Amir blijft. Na 0,45 s begint ze, als ze kruipt, stilstaat of net geraakt is (nooit
  midden in het spuwen). 0,55 s waarschuwing: ze duikt ineen, kijkt over haar schouder en haar staart trilt. Dan draait ze met haar rug naar je toe en veegt haar staart tot 1,5 Amir voor
  haar over de straat (0,31 s, versnelt, met stof; Tom na het spelen: "een fractie sneller", was 0,62 en 0,39 s). Een leven en een flinke duw. Erover springen (hoger dan 0,17 Amir) of weglopen kan. Haar kant ligt na een derde van de waarschuwing vast.
  Daarna ligt ze 1,4 s open: ze blijft raakbaar en een treffer breekt haar herstel niet af. Pas 1,6 s later kan de volgende.
- De volgorde en het tempo staan als rijen clipbeelden in `MFE.zwiep` (`tell`, `haal`, `terug`), niet in het vel. `punt` in `mfezi.json` is per beeld hoe ver haar staart naar voren ligt.
- **Dreiging** (`mfeDreigStap`, `mfeDreigStoot`, `MFE.dreig`): een keer per gevecht, als ze voor haar laatste ronde (nog drie treffers) uit de grond komt. 1,8 s: oprichten tot ruim een Amir hoog, kap
  wijd, drie stoten. Per stoot vallen er vier druppels om haar heen (`d.prik`, een half leven, geen plas) en vliegt er een langs de camera (`mfeCam`, `mfeCamTeken`, raakt niets; bij Simple graphics een in plaats van drie).
  Ze is dan raakbaar. Daarna `s.woest`: drie keer spuwen, de derde altijd anders dan de tweede, en bijna half zo korte pauzes (`woest`).
- De extra beelden (`zwiep`, `dreig`) laadt alleen een level met `mfeTwee` (`mfeExtra`).
- Later misschien: inzakken na de derde treffer (voorstel, nog niet gekozen).

## Uit het zijraam met de takel (`gevel.rol`, `MFE_OP`; Mfezi: Test 4, straks ook Ishmul)

Gekozen door Tom (1-1-2027, filmpje B; de sprong, het luik zonder takel en het dak vielen af). In Test 4 komt ze om de beurt uit het raam en uit de kruik (schuif "Test 4: how she arrives").

- Het gevelveld `rol: 'l'` of `'r'` hangt aan die zijmuur een hijsbalk met een rol stof, vlak voor een luik op de eerste verdieping dat daar altijd hangt (`stadZijLuiken`). Het is gewoon decor en
  hangt er altijd (`mfeRolTeken`), dus het verraadt haar niet. Kies een muur van minstens twee verdiepingen zonder kraam, galerij of vaandel eronder, met ruim 4 Amir vlakke straat ervoor.
- Staat Amir tussen 0,7 en 3,6 Amir voor de muur, dan gluurt ze langs het luik, kronkelt om de rol, de takel slipt, ze valt, richt zich op met haar rug naar hem, draait, sist (twee keer `mfeDreig`, dus met
  plassen) en schiet eraf: 7,8 s. Ze is pas te raken als ze eraf komt (`af` in `mfezi.json`). Daarna hijst de takel de rol weer op.
- Zolang `s.op` bestaat hangt ze eraan (`mfeOpStap`: `opwacht`, `takel`). Hoe hoog (`hg`) en hoe scheef (`ph`) staat per beeld in `mfezi.json`; balk, touw en rol tekent de code uit `takelding.webp`.
- `takel.webp` (140 beelden) staat alleen in het geheugen zolang ze eraan hangt (`mfeOpLaad`, `mfeOpVrij`), ook bij een gast.
- Bakken: `tools/mfezi_takel.py` met `zij.py` en de gekleurde clipbeelden (`goud_beelden.zip`, uitpakken naar `/tmp/w/tk/g`) uit `snake-oil/elite/takel/` in de projectmap. Haar eigen paalclip, niets nieuws uit Grok. Het
  goud zit er al in: kiest Tom ander goud, draai dan eerst `zij.py goud`. Test: `tools/mfezi_op_test.js`.
- Het groen over een dakhoek is het gevelveld `hang: 'l'` of `'r'` (`STAD_HANG`): bougainvillea op een huis van een verdieping, in elk stadslevel.
- Keuzes van Claude: de tijd, de afstanden, het ophijsen, en dat ze aan de takel onraakbaar is. Test 3 ligt met de geparkeerde laatste fase op `claude/mfezi-intimidatie`.

## Beelden

Per animatie een vel in `enemies/mfezi_elite/` met de maten in `mfezi.json` (`vak`: haar raakvlak en de bek per beeld; `gat`: waar het gat zit; `dx`: hoe ver ze al is).
**Overal even groot** (Tom, 31-12-2026: "ik heb het idee dat ze bij sommige kleiner lijkt"): haar kop was overal gelijk, maar bij het duiken, geraakt worden en de staartwaarschuwing zakte ze tot 19%
in elkaar en bij het kruipen was haar kap smaller. Nieuwe beelden uit `snake-oil/elite/maat/maat41.py` en `zwiep41.py`. Leg een nieuwe animatie daarom altijd naast `sta` op dezelfde grondlijn
en vergelijk hoogte en kap, niet alleen de kop.

`tools/mfezi_elite_bak.py` pakt ze in; de losse beelden staan in de projectmap `snake-oil/elite/spel37/beelden.tar` en komen uit `spel37.py`. Een andere animatie: nieuw vel onder dezelfde naam,
met `--een <naam> <map>` alleen die ene. `raak` komt uit `snake-oil/elite/pijn/raak38.py`: haar gewone lijf met de pijnkop uit Grok (`097c2af5-d228-4803-9958-3cae7ddad571`) erop.
`zwiep` komt uit de Grok-clip `a4d4f624-2190-4b93-85dc-97317b4ab75a` (schermbeelden en `snake-oil/elite/zwiep/zwiep39.py`); `dreig` uit de rig, zonder nieuw Grok-beeld (`snake-oil/elite/dreig/dreig40.py`).

**Vloeiend.** Het spel tekent nooit uit een heel vel. `mfeLaad` pakt achter het laadscherm elk beeld los uit (`createImageBitmap`), bijgesneden op zijn kader (`kad` in
`mfezi.json`, `python3 tools/mfezi_elite_bak.py --kaders` meet ze opnieuw) en op schermmaat. Tekenen uit de vellen gaf bij Tom 35 beelden per seconde en twee hikken van
bijna 0,6 s (testlog 31-12-2026, 18:01, Torch, 4 GB): een vel is uitgepakt tot 20 MB, en op zo'n computer gooit de browser het weg en pakt het midden in het gevecht
opnieuw uit. Nagebootst met 4 GB: 15 keer uitpakken in 20 s (langste 78 ms) werd 3 keer, en geen beeld boven de 100 ms meer. De straat zelf is even zwaar als elke straat in Ishmul.

## Kleur, plas, balk en licht

**Goud (voorlopig).** Ze heet Gilded Spitter, dus haar buik, stekels en de randen van haar vlekken zijn verguld. `tools/mfezi_kleur.py --goud A|B|C|geen`, standaard `GOUD_STAND` (`B`, keuze van Claude);
Tom kiest nog. Na zijn keuze alle vellen opnieuw kleuren en ook `design/quests/mfezi.webp`.

- **Kleur** (Tom, 1-1-2027): lijf 15 Tabak, gif Olie van Jeradi, ogen `#d4b411`. `tools/mfezi_kleur.py <amber> <uit>` kleurt haar amberkleurige vellen om; die staan in de
  projectmap `snake-oil/elite/kleur/amber`. Een nieuwe animatie maak je dus eerst in amber. De kop op de questkaart (`design/quests/mfezi.webp`) is een uitsnede uit het spel.
- **Plas**: drie vormen (`plas1.webp` tot `plas3.webp`: een brede plas, een lange veeg en een dubbele), elk een lus van 16 beelden uit `tools/mfezi_plas.py` (getekend, geen
  Grok). `mfePlasLeg` kiest vorm, maat (`MFE.poel.maat`) en kant uit knikkerzakken; de maat telt ook voor waar hij pijn doet. Simple graphics laadt alleen de eerste vorm.
- **Naam**: in het spel heet ze Gilded Spitter (`MFE.naam`). Het is een zeldzaam ras, geen uniek dier; de oude mensen noemen het mfezi, en zo heet ze in de code en de testlevels.
- **Balk**: `mfeBalk` in plaats van de gewone balk: geel, met haar naam, twee giftanden en een streep per vlucht (`MFE.zet.per`). Wat ze net verloor blijft even licht staan.
- **Licht**: `mfeLicht` kijkt of er een plas dichtbij ligt of dat ze gaat spuwen; `mfeCel` legt dat op haar beeld op een vast doek. Staat uit bij Simple graphics. Haar schaduw tekent `mfeTeken`.
- **Druppels**: `mfeTandDrup` laat gif van haar tanden vallen. Alleen beeld, het raakt niets.

## Wat nog voorlopig is

- Haar beelden komen uit schermbeelden van de Grok-clips; de originelen ophalen (regel 18) doen we na Toms ja.
- **Geluid**: alleen bestaande geluiden uit het spel. Haar eigen geluid ligt stil (Tom, 31-12-2026).
- Kale plekken, een wond en een stukje staart eraf staan niet in het spel: Tom wilde de wonden en schubben voorlopig laten zitten. De schuif **Scales fly off** laat alleen schubben wegspringen en staat uit.
- In Co-op is ze niet nagerekend: een gast ziet haar niet goed.

Nakijken: `node tools/mfezi_elite_test.js [map] [--deel=gevecht,plas,ontwijk,worp,echt,vuur,zwiep,dreig,beeld]` (`zwiep` en `dreig` in een eigen run, die laden Test 2).
