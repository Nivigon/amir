# Het kind met de vlinder (KIND)

Op verzoek van de opdrachtgever (07-12-2026): een dorpsjongen van een jaar of acht die lachend achter een vlinder aan rent.
De vlinder zit niet in de frames: het spel tekent hem in code (`VLINDER`, `vlinderTeken`, `kindVlStap`), net voor zijn
uitgestoken hand linksboven, waar de jongen steeds naar kijkt. Zie "De vlinder" hieronder. Hij rent in de Water Court van Ishmul (zie "In een level").

## Gedrag

- **ren**: rent op zijn pad, 3 tot 7 s (`KIND.rennen`), met de hand omhoog.
- **stop**: de vlinder is weg (de tijd is om, of het pad houdt op binnen zijn remweg, `kindRemweg`). Hij gaat de stop in
  op lusbeeld 2 (`KIND.sets.stop.uit`), want daar valt het eerste stopbeeld op de lus; geen crossfade nodig.
- **kijk**: rondkijken (linksboven, over zijn schouder naar rechts, omlaag, terug), stilstaand.
- **spring** (in plaats van kijk, 2 op 6 uit een knikkerzak, `KIND.spring`): de vlinder zit vlak boven hem. Hij hurkt,
  springt twee keer en klapt boven zijn hoofd, en kijkt daarna lachend in zijn lege handen. Dan gaat hij de start in, net als
  na het rondkijken.
- **start**: hij ziet hem weer, kijkt op, lacht, steekt zijn hand uit en rent; na het laatste beeld de lus in op beeld 2.
  De lach (`sounds/kind_lach.mp3`, verbazing en lach uit ElevenLabs) op startbeeld 14, 4 op 6 uit een knikkerzak, zachter
  met de afstand tot Amir (stil op 14 Amir). Of hij de andere kant op gaat: 2 op 6 uit een eigen zak, en altijd als het pad
  aan zijn kant op is (minder dan 4 Amir).

De snelheid komt van de voet die op de grond staat (`ren_v`, 665 doek-px per s, ongeveer 1,6 Amir per s), in de stop
afgebouwd van beeld 24 tot 42 (`rem`) en in de start opgebouwd van 38 tot 43 (`gas`), zodat zijn voeten niet glijden.
Wissels tussen sets zonder aansluitbeeld (stop naar kijk, kijk naar start) gaan met een crossfade van 0,14 s.
In Co-op beslist de host en de gasten spelen het na (`{t:'kind', act, x, d, l}`, elke 2 s een positie).

## De vlinder

Een vlindertje in code, zonder plaatjes (`VLINDER`: monarch, citroentje, blauwtje en witje, gedempte kleuren; de proef met
alle vier staat in `notities/proeven/vlinders.html`). Elk nieuw kind krijgt de volgende soort. Bij het kind is hij 1,4 keer
zo groot als een losse vlinder (`KIND.vl.schaal`), anders zie je hem op spelmaat niet. Hij volgt de stand van het kind,
dus ieder rekent hem zelf, ook een gast in Co-op (geen bericht):

- **ren**: hij fladdert voor de hand (`KIND.vl.hand`, in doek-px vanaf de voet), met wat voorsprong zodat hij er niet
  achteraan hangt, en wiegt eromheen (`wieg`).
- **stop en kijk**: hij vliegt door, sneller dan het kind en omhoog, en vervaagt (`KIND.vl.weg`).
- **spring**: hij komt meteen terug, van voor en boven, en fladdert vlak boven het kind, net boven zijn handen
  (`KIND.vl.spring.top`: per springbeeld de hoogste pixel, gemeten, plus `marge`). Bij elke sprong schiet hij opzij, hoe
  hoger de handen hoe verder (`ontwijk`: de eerste sprong naar voren, de tweede terug), zodat de klap net mis is. Vanaf
  beeld 78, als het kind in zijn lege handen kijkt, vliegt hij weg zoals bij de stop.
- **start**: vanaf beeld 4 komt hij ver voor het kind uit en hoog terug (`KIND.vl.terug`), en daalt naar de hand terwijl
  het kind opkijkt en lacht; vanaf beeld 17 zit hij weer voor de hand.

Een opname staat in `notities/proeven/kind_vlinder.mp4`.

## In een level

In Ishmul, de map van Co-op Survival (`MP_ISHMUL_LEVEL`, op verzoek, 07-12-2026): in de Water Court rent hij op het hof
voorbij de stenen brug heen en weer, langs de winkel van Duka en het huis met de trap tot voor de castellum
(`kind: {pad: {r: 4250, l: 2250}, x: 3300}`, de vloer daar is vlak op 140). Hij rent ook als de Water Court dicht is,
achter de rand, zodat hij er al is als het hof opengaat. `readLevel` neemt het veld `kind` over.


`kind: {pad: {r, l}, x}`: hij rent tussen `pad.r` en `pad.l` heen en weer en begint op `x`. In de sandbox de knop
**Child** (rij Kind, onder Beeld en geluid): hij rent om Amir heen, 1400 links en rechts van waar Amir stond.
Hij heeft geen gevaar-gedrag (wegrennen bij een vijand zoals de dorpeling en de waterdraagster): daar zijn nog geen
frames voor. In een level met vijanden zet je hem dus voorlopig waar het rustig is.

## De frames

Vier Grok-clips in `karakters/kind1/bron/` (`clip_grok_<id>.mp4`): renlus 9fa665fb, stoppen 3eb91776, rondkijken 2cf1d02e,
weer rennen 24f02e04, springen 071f742e (ontwerp ce82d0a4, renpose d06fe895). `tools/kind_knip.py` keyt ze, zet ze op een maat (elke clip een
eigen schaal en verschuiving, Grok kadreerde ze alle vier anders) en een grondlijn (`DY`), en herstelt de olijfgroene huid en
de regenboogvingers die Grok in de eerste seconde van de 16:9-clips tekende (`huid_herstel`: de huidtint naar die van de
renlus, groene en roze vlekjes aan de rand naar huid). De springclip is kleiner gekaderd (ruimte boven zijn handen): het doek is daarom bovenaan hoger (`BOVEN`), een wit landingsringetje van Grok gaat eruit (`RINGBAND`) en twee verwrongen afzetbeelden ook (`SPRING_WEG`, het vorige beeld blijft dan langer staan). Doek 331x566, grond 538, anker 165, lengte staand 360 doek-px
(`KIND.tall` 0,85 Amir). Nakijken: `node tools/kind_test.js` (de hele reeks, de sprong, de lach, het pad, de lengte, gespiegeld).
