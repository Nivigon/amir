# De Mfezi als elite

De zeldzame amberkleurige cobra (de gewone Mfezi uit Test 119, `MFEZI`, staat in `notities/slangen.md`) als elite, geen baas (regel 12). In het spel sinds
31-12-2026 in **Mfezi: Test 1** (Elite tests, eigen map, `MFEZI_1`), op verzoek van Tom. Nog niet in Survival, Co-op, de sandbox, de Maker of het Kill Book.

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
- **Vuur houdt het gif tegen** (Tom, 31-12-2026): elke spuw van Torch en de backjump verbranden het gif in de lucht als de vlam het raakt (`vsBrandWeg`), en dan
  komt er ook geen plas. Een plas die er al ligt blijft liggen.
- **Geraakt** (`raak`, Tom 31-12-2026): haar kop slaat achterover, dan krimpt ze ineen met de bek dicht en de ogen dichtgeknepen, trilt even, en schiet boos terug.
  Duurt 0,7 s (was 0,43), dus ze ligt per treffer een kwart seconde langer stil. Alleen als ze kruipt of stilstaat: tijdens het spuwen gaat ze door, en bij de derde treffer duikt ze meteen.
- **Vluchten**: na drie treffers duikt ze de grond in. 1 tot 2,2 s later bolt de straat op (0,55 s) en schiet ze daar omhoog, voor of achter je, 3,5 tot 4,9 Amir weg
  (`mfeKiesPlek`: vlak, geen gat of trede, binnen `level.mfeVeld`). Een treffer meer dan drie telt niet door, dus ze komt altijd twee keer terug.
- **Verslagen** na negen treffers: ze strekt zich, sist en verdwijnt in de grond. Geen doodsanimatie (Tom).
- Het paneel **Mfezi: tune** (`level.mfeTune`) heeft een schuif per getal. Alle getallen zijn een eerste gok van Claude.

## Beelden

Per animatie een vel in `enemies/mfezi_elite/` met de maten in `mfezi.json` (`vak`: haar raakvlak en de bek per beeld; `gat`: waar het gat zit; `dx`: hoe ver ze al is).
`tools/mfezi_elite_bak.py` pakt ze in; de losse beelden staan in de projectmap `snake-oil/elite/spel37/beelden.tar` en komen uit `spel37.py`. Een andere animatie: nieuw vel onder dezelfde naam,
met `--een <naam> <map>` alleen die ene. `raak` komt uit `snake-oil/elite/pijn/raak38.py`: haar gewone lijf met de pijnkop uit Grok (`097c2af5-d228-4803-9958-3cae7ddad571`) erop.

**Vloeiend.** Het spel tekent nooit uit een heel vel. `mfeLaad` pakt achter het laadscherm elk beeld los uit (`createImageBitmap`), bijgesneden op zijn kader (`kad` in
`mfezi.json`, `python3 tools/mfezi_elite_bak.py --kaders` meet ze opnieuw) en op schermmaat. Tekenen uit de vellen gaf bij Tom 35 beelden per seconde en twee hikken van
bijna 0,6 s (testlog 31-12-2026, 18:01, Torch, 4 GB): een vel is uitgepakt tot 20 MB, en op zo'n computer gooit de browser het weg en pakt het midden in het gevecht
opnieuw uit. Nagebootst met 4 GB: 15 keer uitpakken in 20 s (langste 78 ms) werd 3 keer, en geen beeld boven de 100 ms meer. De straat zelf is even zwaar als elke straat in Ishmul.

## Wat nog voorlopig is

- Haar beelden komen uit schermbeelden van de Grok-clips; de originelen ophalen (regel 18) doen we na Toms ja.
- **Geluid**: alleen bestaande geluiden uit het spel. Haar eigen geluid ligt stil (Tom, 31-12-2026).
- Kale plekken, een wond en een stukje staart eraf staan niet in het spel: Tom wilde de wonden en schubben voorlopig laten zitten. De schuif **Scales fly off** laat alleen schubben wegspringen en staat uit.
- In Co-op is ze niet nagerekend: een gast ziet haar niet goed.

Nakijken: `node tools/mfezi_elite_test.js [map] [--deel=gevecht,plas,ontwijk,worp,echt,vuur,beeld]`.
