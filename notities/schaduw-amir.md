# De schaduw van Amir

## de schaduw van Amir

`AMIR_SCHADUW`, `amirSilhouet`, `amirSilLeg`, `drawAmirSchaduw`: zijn eigen frame als silhouet op de grond, in twee lagen en nergens een ronde vlek. De omgevingsschaduw (`omgeving`) is het silhouet recht naar beneden platgedrukt, dikker gemaakt en zacht, half achter en half voor de voeten; die is er altijd, ook onder de grond, even sterk als het licht rond hem (`amirLicht`, uit `lkRondAmir`). De zonneschaduw: richting en lengte uit de zon van het uitzicht (`zonSchaduw`, `sun` in `SCENES`): naar voren, want de zon staat achter het landschap, opzij van de zon af, en langer naarmate de zon lager staat, tot 1,2 keer zijn lengte. Onder de grond of onder rots alleen waar de zon komt (`amirZon`, uit `lkZon`). In een sprong blijven beide recht onder hem; de zonneschaduw vervaagt snel (`wegSil`), zodat de omgevingsschaduw de landing aanwijst. Getekend na de terrassen, treden en keien (`amirSchaduw`, vlak voor de lichtkaart), anders vallen die eroverheen. Bij een ravijn en op een zuil knipt hij de schaduw af langs dezelfde grillige breukrand als het steen (`traceGap`), op een zuil over zijn hele breedte (de platformrand van een zuil is een halve Amir smaller, zie `terracePlats`), anders staat er een rechte kant in de schaduw. Een keer per frame gebakken, en dat voor elk frame van Amir vooraf in `warmBouw` (idle, loop, stoot, worp, zwaai, sprong, bukken, kruipen), zodat de eerste keer niet midden in het spel valt. De omgevingsschaduw vervaagt het silhouet een keer en stapelt die vervaagde kopie verschoven (`dik`), in plaats van elke kopie apart te vervagen: hetzelfde beeld, een derde van de tijd. De ravijnen en de lichtkaart gebruiken nog de vaste `LK.zonHoek`

Op een dak in de stad achter de kartels tekent hij geen schaduw (`stadAchterKanteel`, zie "Achter de kartels" in
notities/stad.md): die zou over de voorkant van de muur vallen. Ook niet voor de andere Amir, de bandiet, de baviaan, het
goudaapje en elke `zonEllips`.

## het bakbudget (PERS_BAK)

`PERS_BAK`, `persBakMag`, `persKladDoek`, `amirSilLeen`. Dezelfde `amirSilhouet` tekent ook de schaduw van de bandiet,
de baviaan en het goudaapje, en die frames bakken niet vooraf (de bandiet alleen heeft er al 530). Kwam er een bandiet in
beeld of begon hij aan een nieuwe beweging, dan bakte een beeld er soms tien tegelijk, elk met een blur en een paar nieuwe
canvassen: een hapering, gemeten in Rivier 1 en 3, Rivier 13 en ook Valse Koning 1. Nu bakt een beeld er hoogstens
`PERS_BAK.perBeeld` (3, samen met de lichtranden van `plichtRand`), de rest volgt de beelden erna. Een schaduw die moet
wachten leent de laatst gebakken schaduw uit dezelfde animatie (dezelfde map, `amirSilLeen`), dus bijna dezelfde vorm,
en knippert niet. Op het laadscherm (`laadWacht`) geldt het budget niet. De twee hulpdoeken van het bakken worden
hergebruikt (`persKladDoek`), alleen de schaduw zelf is een nieuw doek.

## de andere Amir (Co-op en het Duel)

`pvpSchaduwen`: de teamgenoot of tegenstander krijgt dezelfde schaduw als mijn Amir (`drawAmirSchaduw` en
`fakkelSchaduw`), getekend op dezelfde plek in de volgorde (na `amirSchaduw`, voor de lichtkaart). Het silhouet komt van
het vaste plaatje van zijn frame (`pvpBeeld`), met een outfit van Mkuki het skinframe (`mkSkinVan`, zoals
`amirVormBeeld`), niet van het doek van `broekBeeld`: dat doek is elk beeld anders en zou de cache per plaatje breken.
Zijn vloer is `vloerBij(g.x, g.h)`; boven een ravijn (geen vloer) en dood heeft hij geen schaduw. Druk
(`drukAmirSober`) of mikkend met de rig: de ellips van mijn Amir in de drukte. Met dezelfde outfit als ik zijn de
silhouetten al gebakken (`warmBouw`); een andere outfit bakt onder `PERS_BAK` en leent zolang.

## de zonnige ellips (ZON_ELLIPS)

`ZON_ELLIPS`, `zonEllips`, `zonEllipsZ`. Wie geen silhouetschaduw heeft (slangen, fosforslang, schorpioen, hyena,
panter, kooiman, kruisboog, zweepman, schildbandiet, Reinier v1 en v2, Nyundo, Murghtaan, Duka, Kivuli, de mentor, het
stadsvolk en de dorpelingen) krijgt een ellips, en die gaan allemaal door `zonEllips`. Eerst had elke soort een eigen
inline ellips met een eigen sterkte (0,22 tot 0,44) en lag hij recht onder de voeten; nu is de sterkte overal
`ZON_ELLIPS.alfa` (in de sneeuw `winterAlfa` in `AMIR_SCHADUW.kleurWinter`, zoals de witte panter het al had), en schuift
en rekt de ellips mee de kant op waar de zon de schaduw werpt (`zonSchaduw`, maal `schuif` en `voor`, hooguit `max` keer
de halve breedte opzij). `hoog` is hoe hoog de figuur op het scherm is: een slang of schorpioen schuift dus weinig, een
mens of Nyundo meer. Waar geen zon komt (`amirZon` met zijn `x` en vloer) en binnen (`binnenNu`) ligt hij recht onder
de voeten. De zon wordt een keer per beeld uitgerekend (`zonEllipsZ`, leeggemaakt in `loop`), dus het kost per vijand
een ellips, zoals voorheen; gemeten met `tools/drukte_meet.js --mix` geen verschil binnen de ruis.

Niet erdoorheen: de lijken en landingsplek van de bandiet, de neervallende sluipdood, tonnen, stenen en de speer.

