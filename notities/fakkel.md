# Fakkel

## fakkel: een geanimeerde wandfakkel

`FAKKEL`, `fakkelLaad`, `fakkelFrame`, `fakkelTeken` (na `deurTeken`, dus op de rots en voor de vijanden), `fakkelReset`, `fakkelGeluid`: een brandende wandfakkel met beugel (`design/fakkel/`, uit `tools/fakkel.py`, de 24 frames uit de magenta-bron in `design/fakkel/bron/`). Frame 0 tot 15 is de brandende loop; 17 tot 24 is het uitgaan, nu ongebruikt. Puur decor (houdt Amir niet tegen), in de wereld dus schaalt mee met Amir en de zoom. Een level zet hem met `fakkels: [{x, y, s, f}]` (x de schacht, y de voet boven de grond in Amir, s schaal, f spiegelen). Levend met een flikkerende warme gloed en een brede omgevingspool (`gloed`), opstijgende vonken (`fakkelVonken`), een zachte meeademende schaduw op de wand (`schaduw`) en een heel zacht vuurgeluid als je in de buurt komt (`fakkelGeluid`: de opname `sounds/fakkelvuur.mp3` als lus op de gedeelde AudioContext, lui geladen met fetch en decodeAudioData in `fakkelVuurLaad` zodra er voor het eerst een fakkel in de buurt is; `FAKKEL.geluid`: `bereik` in px waarbinnen hij hoorbaar wordt, `vol` een gain die boven 1 mag omdat de opname zelf zo'n 30 dB onder de muziek zit, `lusVan` waar de lus begint, voorbij de stille aanloop van de opname; de nabijheid van de dichtstbijzijnde fakkel in beeld dempt in en uit op de wandklok, onder de grond gedempt). Voorheen een ruisbed uit de Web Audio API, zonder bestand. Als lichtbron werpt hij ook een schaduw van Amir, de bandiet en de baviaan, van de vlam af (`cast`, `fakkelCast`, `fakkelSchaduw`, naast `drawAmirSchaduw`): alleen waar de zon het niet wint. `fakkelCast` geeft een overname `w` (0..1) uit `donker` (1 min hoeveel zon er valt maal het daglicht van het uitzicht) maal de nabijheid tot de vlam maal `over`; daarmee dempen de aanroepers de zonschaduw (zonHier maal 1 - w) en kleurt `fakkelSchaduw` zijn eigen schaduw in. Zo staat er nooit meer dan één volle richtingsschaduw: in het donker bij een fakkel wint de vlam, verder weg de zon, en in vol daglicht is `w` nul en verandert er niets (dus de echte episodes, zonder `fakkels`, blijven gelijk). Een echte, meeflikkerende schaduw dus in een gang, 's nachts of in een `dark_`-uitzicht. Zonder fakkels in het level (ze kunnen tijdens het spel weggaan, zoals bij de avond in Co-op) dooft een geluid dat nog speelt uit, in plaats van door te knetteren. Test 35 heeft er een naast de deur; in de sandbox onder Decor, Fakkel (op de grond, op de wand, gespiegeld, en **In het donker** dat een nachtscene zet zodat je de cast-schaduw ziet). Staat niet in de kleine set

## donker met gaten: de diepe nacht met licht rond de fakkels

`donkerGatenNa`, `fakkelLichten`, `gatenDoek`, `SCENES.stad_diepnacht.gaten`. Een uitzicht met `gaten` legt na de
lichtlaag (en voor `stadNachtNa`) een multiply over de wereld: overal de kleur `kleur`, behalve rond elke fakkel en elk
brandend raam of lampje van de stad, waar het weer naar wit loopt. `fakkelTeken` geeft per fakkel in beeld zijn plek en
flakkering door (`fakkelLichten`, met de transform van dat moment, zoals `stadNachtGloed`), de ramen komen uit
`stadNachtGloed`. Het masker wordt op een kwart van de resolutie getekend (`schaal`) en opgeschaald: alleen zachte
verlopen. Daarna nog een zachte warme gloed om elke vlam (`warm`, `warmA`, `warmR`).

Maten in `gaten`: `fakkelR` de straal van een lichtpoel in fakkelhoogtes, `raamR` en `raamA` de straal en sterkte rond
een raam. Alleen `stad_diepnacht` heeft het, en dat gebruikt alleen Co-op (de diepe nacht van The Dye Yard, zie
`notities/multiplayer.md`). Een level kan het met `lagen: 'stad_diepnacht'` ook; er zijn dan wel fakkels nodig, anders
is alles donker.

**De fakkel van Torch** (de vuurspuwer, 25-12-2026, wens van Tom) knettert zacht mee met dezelfde opname en dezelfde lus (`fakkelGeluid`): `torchVuur` geeft de sterkte, als deel
van een wandfakkel vlak naast je. Je eigen fakkel `FAKKEL.geluid.torch.zelf` (0,33), die van een teamgenoot tot `ander` (0,6), minder tot `bereik` (900). Alleen het
dichtstbijzijnde vuur telt. Dood is stil. Uit te zetten onder Settings (`#torchgel`, `torchGelZet`, `amir.torchgeluid`); de wandfakkels blijven te horen.
