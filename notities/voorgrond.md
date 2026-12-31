# De voorgrond

### De voorgrond hoort bij elk level

Elk level heeft een voorgrond: de onscherpe laag vlak voor de camera die het beeld diepte geeft.
Dat is geen keuze per level maar standaard. Zet een level er zelf geen, dan krijgt het er een van
het spel (`vgStandaard`): ijl (`VG_STANDAARD.dicht`), over het hele level, met open plekken rond
alles waar je naar moet kunnen kijken: ravijnen en de plekken waar er later een openscheurt, zegels,
de rots met de rune (die reikt ver naar rechts, want de rots staat aan de kant waar Amir aankomt), de
poort (`muur`), de fakkels en het veld van de eindbaas. Zo verbergt hij nooit een rand, een schijf of
een vijand die je moet zien. De maten van die open plekken staan in `VG_STANDAARD`. De standaard hangt
aan het level zelf, dus ook een level uit de Maker krijgt hem.

Een eigen `voorgrond` in de definitie gaat voor de standaard (Test 11 heeft er een). Doe dat als een
level een plek heeft waar de voorgrond iets moet vertellen: dicht gras aan het begin, een schedel in
het gras bij een eindbaas. `voorgrond: false` zet hem uit; doe dat alleen met een reden.

De voorgrond heeft twee lagen (`VG_LAGEN`), van ver naar dichtbij, en daardoor zit er ook binnen de
voorgrond diepte:

| laag | schuift | grootte | onscherp | schaduw |
| --- | --- | --- | --- | --- |
| ver | 1,2 keer de wereld (1,4 verticaal) | 0,6 | een beetje (3) | 0,85 van de schaduw |
| dichtbij | 1,45 keer (1,8 verticaal) | 1 | veel (7) | de hele schaduw |

Beide lagen lezen dezelfde stroken; de verre laag heeft een eigen reeks, zodat de pollen niet op
elkaar staan, en staat wat dichter op elkaar omdat hij kleiner is. Losse stukken (`los`) staan alleen
in de dichtbije. In de winter staan er de besneeuwde versies (`winter` bij elke soort in `VG_SOORT`)
met een koelere, lichtere schaduw (`VOORGROND.schaduwWinter`), anders wordt de sneeuw bruin; 's nachts
staat hij dieper in de schaduw, naar de gloed van het uitzicht. De hele voorgrond kost zo'n 0,05 ms per
beeld: de plaatjes worden per soort, laag en tint een keer onscherp gemaakt en bewaard.

## voorgrond: de laag tussen de camera en Amir

`VOORGROND`, `VG_SOORT`, `VG_LAGEN`, `vgStandaard`, `drawVoorgrond`: onscherp gras, struiken, keien en een schedel vlak voor de camera, in twee lagen; schuift sneller dan de wereld, ook verticaal, en valt onder de grond weg. Elk level heeft er een (zie "de voorgrond hoort bij elk level")

Op de kleigrond (`savGrond`) komen het gras, de struik en de kei uit `design/savanne/voorgrond/` (`sav`, `hSav`); zie `notities/savanne-keuring.md`.

## de stadsvoorgrond

`VG_STAD`, `vgStad`, `vgStadThema`, `vgMixKies`, `vgStadKnoopVrij`, `vgLaadLevel`: met `voorgrond: 'stad'` krijgt een
level in plaats van gras spullen uit de straat. Alle tien de levels van De Gouden Poort hebben het; de andere
stadslevels houden `voorgrond: false`.

- **De soorten** staan gewoon in `VG_SOORT`, met `lui: true`, zodat ze pas laden als een level ze gebruikt
  (`vgLaadLevel` in `laadLevel`): `kruik`, `mand`, `potten` (uit `design/stad/voorgrond/`, geknipt uit
  `voetdecor.png` door `tools/stad_voorgrond.py`) en `muur` (`leem_rand.png`).
- **Gemengd, en het volgt de straat.** `vgStad` hakt het level om de `VG_STAD.stuk` (1500) in stukken. Elk stuk
  krijgt een thema van `vgStadThema`: een kraam (`stad.kramen`) geeft `markt`, een terras met `look: 'leem'` geeft
  `muur`, en waar `VG_STAD.vecht` (2) of meer vijanden op straat staan (geen `dak` of `vloer`) blijft het `kaal`.
  Staat er niets, dan kiest het zaad van het level (uit zijn naam) met de kansen in `VG_STAD.themas`. Twee gelijke
  stukken naast elkaar worden een strook. Een strook heeft een `mix` (soort en gewicht) in plaats van `struik`
  en `kei`, en een eigen `dicht` (het muurtje dichter, zodat het een muur wordt).
- **Open plekken** (`VG_STAD.open`): het einde, een poort (`poorten`), de binnenkant van een huis (`binnen`, een
  eigen strook), het veld van Nyundo (`brutus.van` tot `tot`), een arena, en alles wat je op straat moet vinden
  (`vind`): een kalebas op de grond (`hppotions` zonder of met een lage `y`), een ton met een kalebas, een wapenrek
  (allebei op `tonPlekX`, niet op een dak of zwever) en de munt. Bij een knooppunt van een stadje (`straten`) slaat
  `drawVoorgrond` de plek over (`vgStadKnoopVrij`): het pad `kruis_voor.png` heeft al zijn eigen donkere voorgrond.
- **De zoom.** Een stadslevel speelt uitgezoomd; de stadsvoorgrond schaalt en schuift met `viewZoom()` mee, zodat hij
  zich tot de straat verhoudt zoals het gras tot de savanne. De gewone voorgrond doet dat niet (zoals voorheen).
- **Donker**: `VG_STAD.donker` (0,6) maakt hem donkerder dan het gras, een silhouet in de felle straat; het
  voorbakken in `warmBouw` gebruikt dezelfde tint.
- **Wat er uit ging.** Eerst stonden er ook een wapenrek (alleen in de verre laag), losse stenen en hangende doeken in.
  Het rek en de stenen waren in beeld nauwelijks te zien. De doeken hingen als een zwart blok aan niets, en ze hingen
  waar vijanden op galerijen staan. Komen ze terug, dan met een balk of luifelrand bovenin, met wat kleur, en niet
  boven een galerij of dak met vijanden. Het muurtje staat nog ter beoordeling: het is een rij gelijke kartels en
  kan op een rij hoofden lijken.

## Het regenwoud: silhouetten boven en onder (20-11-2026)

In een level met een regenwoud-uitzicht (`biome: 'regenwoud'` in `SCENES`) staat er vanzelf een bijna zwarte,
onscherpe rand voor de camera, gemaakt van bestaande plaatjes:

- **Onderin** de gewone voorgrond (`drawVoorgrond`), maar met `vgRegenwoud(lv)` als lijst: de open plekken van
  `vgStandaard` (ravijnen, einde, arena) en daarbinnen per stuk van `VG_RW.stuk` een thema (dicht, ijl of kaal)
  met struik en gras. De kleur is `VG_RW.kleur` (per kanaal, bijna zwart met een zweem groen; de verre laag
  1,6 keer lichter), in plaats van de schaduw van het licht.
- **Bovenin** `drawBladerdak`, na de voorgrond: plekken om de `BLADERDAK.plek` schermpixels, elke plek leeg, een
  kroon (de struik ondersteboven, soms met lianen), een tak (de hangende stam) met lianen, of alleen lianen. Een
  groep plekken (`groep`) kiest een dichtheid uit `vol`, met 0 voor open lucht. Het schuift iets sneller dan de
  wereld (`par`) en nauwelijks in de hoogte (`dy`); een liaan wordt korter gemaakt als zijn punt anders onder
  `diep` (deel van de schermhoogte) zou hangen, zodat er niets in de speelstrook hangt.

Het zaad komt uit de naam van het level (`lvZaad`), dus elk level ziet er anders uit en hetzelfde level bij een
nieuwe ronde precies hetzelfde. Onder de grond valt het weg zoals de gewone voorgrond (`VOORGROND.weg`). Een level
zet het uit met `silhouet: false`. In de sandbox staat het aan zodra het uitzicht Regenwoud is en de knop
Voorgrond op Uit staat.

Tegelijk zijn de verre laag en de middenlaag van het regenwoud gedempt (`grade` in `BIOMES.regenwoud`): donkerder,
minder verzadigd, minder contrast, iets groener en een tikje onscherp, zodat de figuren loskomen.

## Binnen geen voorgrond

Staat de camera binnen (een kamer of de winkel, `binnenNu()`), dan tekenen `drawVoorgrond` en `drawBladerdak` niets. De standaardvoorgrond (`vgStandaard`) loopt over het hele level, ook over de strook van de binnenkamers, dus zonder die check stond er gras voor de camera in de winkel van Co-op. Alleen de stadsvoorgrond (`vgStad`) liet de binnenkant al vrij.

## Bijna zwart, met losse stukken op vaste plekken

`vgDonker` (0 tot 1, standaard 1) maakt de hele voorgrond van een level donkerder (`vgDonkerNu`); 0,3 is bijna zwart. `vgLos` is een
lijst losse stukken (`{x, k: 'kei' of 'struik', s, f}`) bovenop wat `vgStandaard` zelf kiest, voor een kader bij het begin, een wand
of het einde. Zet ze niet voor een ravijn, een vijand of een plek waar de gids iets voordoet. The First Hunt en The Spear hebben
allebei `vgDonker: 0.3` (Tom, 31-12-2026). Silhouetten van bomen en hutten (`voorHutten`) zijn daar geprobeerd: die bedekten Amir.

## Acaciakruinen voor de camera

Op de savanne hangt er af en toe bovenin beeld een tak van een acacia die vlak voor de camera staat, bijna zwart en
onscherp (`KRUINEN`, `drawKruinen`, `kruinenAan`, na `drawBladerdak`). Geen hele boom en geen uitgeknipte kruin: dat gaf
een snijrand of een boom die nergens aan vastzat. Het is een stuk van de rand van een kruin met een stukje tak
(`design/savanne/vegetatie/tak_a.png`, `tak_b.png`, uit de goedgekeurde acacia's, snijkant links), schuin gedraaid zodat
de snijkant boven de rand van het beeld zit: de tak hangt van bovenaf in beeld. Om de `plek` schermpixels een plek, op
`kans` daarvan een tak, vast per level (`lvZaad`). Schuift sneller dan de wereld (`par`), wiegt heel licht, valt onder
de grond weg zoals de voorgrond en kleurt 's nachts mee (`vgSchaduw`). Level: `kruinen: true` (de 8 savannelevels en
Test 103); niet in de stad, het regenwoud, de winter of binnen.
