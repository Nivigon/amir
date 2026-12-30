# Brinta (werknaam), de oude dierenhandelaar

Een elite van de bandieten met een robijn (geen baas, regel 12). Ze heeft een brandijzer in een hand (ronde kop met een M en een robijn) en gooit een
zak met haar slang. In het spel sinds 30-12-2026 in **Brinta: Test 1** (Elite tests, `BRINTA_1`), op verzoek van Tom. "Brinta" is een werknaam.
N'dondo leest je, Reinier zet druk, zij verdeelt je aandacht: zijzelf of haar slang.

## Hoe het in de code zit

`BRI` (getallen en schuiven), `makeBrinta`, `makeBriSlang`, `updateBri`, `briBaasStap`, `briSlangStap`, `briRaak`, `briTeken`. Allebei staan ze in
`reinieren` met `s.br` (`'baas'` of `'slang'`), net als Reina en N'dondo. Zo raken alle wapens ze vanzelf (het tekenblok van Reinier). Alle afstanden in Amir.

- **Rennen**: tot 2,7 Amir, en dichterbij (2) als ze weer mag slaan.
- **De uitval** (`briUitval`): 0,6 tot 0,9 s inzakken en opladen (het merk gloeit op), dan in 0,2 s een kleine Amir naar voren; 1 leven. Bukken,
  springen, rollen en een stap terug helpen. De weg en de tijden per beeld staan in `enemies/brinta/brinta.json` (`anims.uitval`: beeld, ms, weg).
- **De zak** (`briGooi`): binnen 1,5 tot 5,5 Amir. Hij landt 1,1 Amir voor je en de slang komt eruit. Raak je haar tijdens het uithalen (dubbel),
  dan valt de zak voor haar eigen voeten.
- **De slang is haar huisdier** (Tom, 30-12-2026): 4 levens, kruipt naar je toe, spant (0,75 s) en springt 1,75 Amir. Een beet kost 1 leven en je loopt
  1,5 s trager (`briLoopK`). Mist hij, dan ligt hij 1,3 s plat en telt een klap dubbel. Op nul gaat hij niet dood: hij kruipt terug in de zak.
- **De zak oprapen**: met de slang er weer in rent ze naar de zak en raapt hem op (1,2 s). Dan is ze open: dubbel, en een klap breekt het af. Sta je
  bij de zak, dan moet ze eerst langs je. Pas 15 s nadat de slang op nul stond gooit ze hem weer.
- **Nooit samen** (`briBeurt`): tussen haar uitval en zijn sprong zit minstens 0,8 s.
- Haar levens: 12 (N'dondo 14), omdat haar slang ook 4 levens heeft. De getallen zijn een eerste gok van Claude, Tom nam het voorstel over.
- Het paneel **Brinta: tune** rechtsonder heeft een schuif per getal, en aan of uit voor de uitval en de zak, om een deel apart te proberen.

## Wat nog voorlopig is

- **Haar beelden** zijn schermopnames van de Grok-clips, met het brandijzer in code erop. De originele clips moeten nog opgehaald worden (regel 18): uitval
  `5a7f210c-ba89-4a53-a0fd-70d4faa13452`, herstel `d9cea322-93a1-48fe-8239-2c72a1d8bf0b`, ren `41d1fe1e-3bf9-4ac4-9558-03714d6ff98a`. Ze zijn uitgesneden
  met `bouw/export.py` in de projectmap `brinta/dierenhandelaar/`.
- **Gooien, bukken, geraakt en dood** lenen beelden van de uitval, met wat kantelen in code. De zak is het plaatje van de Sack o' Fangs.
- **De slang** is de zandslang, omgekleurd naar haar eigen ontwerp (de stekeladder, geparkeerd): `python3 tools/slang_kleur.py brinta`.
- **Haar stem** is die van Reina, lager afgespeeld.
- Ze staat niet in de sandbox, de Maker, het Kill Book, Co-op of Survival. In Co-op is ze niet nagerekend.

## Wat daarna komt, een deel per keer

1. De ram: een lange aanloop, 2 levens; mist ze, dan schiet ze door en hijgt ze open. De animatie bestaat al.
2. Het brandmerk: na een uitval 8 s gemerkt, haar slang jaagt dan sneller en springt tot 2,5 Amir. Geen extra schade.
3. De ram dwars door haar eigen slang: die ligt dan 2 s versuft.
4. De tweede zak: vanaf de helft van haar levens een extra slang met 2 levens.
5. Eigen animaties voor gooien, bukken, geraakt en dood, en haar eigen slang.

Test: `node tools/brinta_test.js [map voor de afdrukken] [--deel=uitval,slang,zak,vecht,beeld]`.
