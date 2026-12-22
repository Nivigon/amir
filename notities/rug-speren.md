# Reserve-speren op de rug

## reserve-speren op de rug (prototype)

`RUG`, `RUG_MAX`, `rugSperen`, `rugTrekT`, `rugAan`, `rugVol`, `rugErbij`, `rugUpdate`, `rugTrekKlaar`, `rugSpeerTeken`, `eigenSpeerLos`: 1 speer in de hand plus de rug, dus `RUG_MAX + 1` worpen voor je melee-loos bent. Gooien (`looseSpear`) zet een korte beat (`RUG.trek`); is die om, dan trek je er een van je rug in je hand (`rugTrekKlaar`). Bijvullen bij een losse speer (`losTrek`, met E als je erbij staat, niet vanzelf) of een skelet (`skeletTrek`, `skeletTrekKlaar`): is de hand vol, dan gaat hij op de rug (`rugErbij`). Je eigen gegooide speer die neerkomt terwijl je hand al weer vol is (de beat trok er een van je rug), wordt een losse speer (`eigenSpeerLos`, in `javStick` en `rugTrekKlaar`) in plaats van als `spearX` geclaimd te worden, want het spel kan maar één speer-in-de-wereld als "de jouwe" bijhouden; zo raap je hem gewoon op de rug op. De rug is de HUD: de echte speer (`javImg` met `vaanBlauw`) klein en schuin op zijn rug, per reserve gestapeld (`rugSpeerTeken`, in schermruimte voor Amir getekend zodat hij er deels achter wegvalt; de per-frame geankerde tekening komt later, zie het anker-patroon van `BAV_VALSPEER`). **`RUG_MAX` 0 houdt het hele systeem uit.** De standaard is 1 (`RUG_STANDAARD`), overal: elk level zonder het veld `rugMax`, de sandbox en de arena-modus. Alleen een level met `geenSpeer` houdt hem uit (De Valse Koning zet `rugMax: 1` zelf), en een level kan met `rugMax` een eigen waarde zetten, ook 0 (`readLevel`, `restart` leest het); de sandbox zet het met een knop onder Speer en spullen, **Reserve op de rug** (`sbrug0`, `data-rug`, `sbrugvul`, `rugToon`). Test 39 is het proefstuk. Het talent **Third Spear** van Mkuki (`third_spear`, `extra: 1`) zet er in `restart` een bij, als het level een rug heeft (`RUG_MAX > 0`): standaard 1 in de hand en 2 op de rug. In de sandbox telt het talent niet mee, daar zet de knop de rug

## In een wand met je hand al vol

Komt de speer in een wand terwijl je hand al bijgevuld is, dan blijft hij steken (`jav.rug`, in `javStick` en
`rugTrekKlaar`): E zet hem op je rug, en na `JAV.muurT` valt hij voor de wand neer. De punt zit een stukje in het blok, dus
maak je van een speer in een wand een losse speer, dan altijd via `javNaarLos` of `javVoorWand`, die hem eerst uit de wand
halen. Zonder dat landde hij op het dak van het blok (22-12-2026: onbereikbaar op het huis van het dorpshoofd in The Raid,
ook als de worp dwars door een vermomde spion ging). Nakijken: `node tools/speer_wand_test.js`.
