# Overdracht: de bladzijden van de andere elites en de zeldzame wezens

Rainibe is klaar (29-12-2026). In een volgende chat bedenken Tom en jij samen de anderen, en bouw je ze een voor een. Hoe het werkt staat in `notities/kill-book.md`,
kop "De gescheurde bladzijde"; dit document zegt hoe we samen werkten, wat er nog moet en waar je bij het bouwen op let. Is alles gebouwd, haal dit bestand dan weg.

## Wat er nog moet, in deze volgorde

| wie | id | wat er al is | te bedenken met Tom |
| --- | --- | --- | --- |
| N'dondo | `nondo` | portret, eigen kist (`buitRol('nando')`), notities `nando.md` en `nando-gevecht.md` | drie teksten; dezelfde 1 op 8 uit zijn eigen kist als bij Rainibe? |
| Elite Guard | `guard` | portret; geen kist, en je doodt hem veel vaker | drie teksten; besproken: 1 op 40 van zijn kills per stuk, op de grond met "[E] Pick up" |
| de Mfezi, het eerste zeldzame wezen | nieuw: `mfezi` | alleen Test 119, `notities/slangen.md`; nog niet in het Kill Book, Co-op en de Maker | wanneer hij echt in het spel komt, zijn teksten, en hoe zijn eigen stukken vallen |
| volgende zeldzame wezens | | Tom werkt eraan | per wezen, na toestemming |
| gewone vijanden | alle met een gewone guide | Tom: "de normal units krijg je gewoon na een kill" | wat er met de drop van 1 op 40, de tab Guides in de shop en de guides als beloning van The Back Streets gebeurt |

Bazen komen pas aan de beurt als Tom erom vraagt (regel 12). Maak Impungushe niet ter sprake (regel 14).

## Besloten door Tom, geldt voor allemaal

- Zeven stukken van zijn eigen Kill Book-bladzijde, zeldzaam en om te sparen, nooit een dubbel, gebonden aan je account.
- De volgorde: naam, verhaal, hoe hij vecht, zijn beeld in drie delen, en als laatste zijn zwakke plek.
- Je eerste kill geeft altijd de naam. Dat geldt ook voor spelers die hem al eerder doodden.
- Een stuk kan overal vallen: zijn eigen bron, andere kisten, de Mystery Bag, en heel zelden in de wereld. Missen meer spelers het, dan rollen ze erom. Uit je eigen Mystery Bag nooit.
- Een zeldzaam wezen werkt als een elite, met een iets grotere kans in de wereld (voorstel van Claude: 1 op 350 tegen 1 op 500). Het staat vooraf in het boek als schaduw met ???, zoals elke andere vijand.
- De bladzijde is zijn gewone bladzijde, letterlijk gescheurd. Geen nieuwe kleuren papier.
- Het laatste stuk geeft de film: los, zacht gloeien, licht trillen, magisch samentrekken, en dan naar de knop van het Kill Book.
- Guides van elites zijn niet te koop.

## Zo werkten we samen

1. **Een vijand tegelijk.** Eerst bedenken, dan bouwen. Bouw pas als Tom dat zegt.
2. **Lees eerst wat hij echt doet**, in zijn notitie en in de code, voordat je een tekst schrijft. De tekst moet kloppen met het gevecht van nu.
3. **Drie teksten** (`wat`, `zwak`, `lore`), Engels met de Nederlandse vertaling ernaast, in de chat. Eenvoudig Engels, korte zinnen, toetsen als `[V]`. `wat` is hoogstens drie regels in het boek. De lore is een of twee zinnen in zijn eigen stem of van wie hem kent.
   Noem geen los level of modus. Zet een tekst er pas in na Toms akkoord.
4. **Laat het zien in het echte boek**, met een plaatje uit het spel zelf en niet met een losse schets. Bij Rainibe ging het mis toen de schets een ander papier had dan het boek.
5. **Kansen eerlijk doorrekenen**: vertel hoeveel kisten of kills iemand gemiddeld nodig heeft. Een kans is altijd een knikkerzak (regel 16). Tom vond 1 op 20 kills voor een hele guide veel te vaak.
6. **Kort en concreet**, een vraag tegelijk, met een voorstel erbij. Zeg erbij welk getal van jou komt.

## Zo bouw je er een

1. `KB.soorten`: `stukken: 7`, `wat`, `zwak`, `lore`, en zo nodig `vaker: { wereld: 350 }`. De Nederlandse teksten in `TAAL_NL`.
2. Een nieuw wezen: ook een groep in `KB.groepen` als Tom die wil, een tak in `kbSoort`, een regel in `tools/killbook_portret.py`. Kijk of de lijst links nog past (de test meldt het).
3. `tools/pagina_stuk.py`: zijn id en de naam op het papiertje in `IDS`, dan `python3 tools/gen-offline-manifest.py`.
4. Zijn eigen bron. Met een kist: `buitRol`, nu `kbStukTrek('reinier')`. Zonder kist: vanuit `mpcKill`, zoals `kbStukMens`, met `kbStukLos`. Andere kisten, de Mystery Bag en de wereld gaan vanzelf (`kbStukKies`).
   Let op: elke soort heeft daar een eigen zak, dus elke soort erbij maakt het totaal aan stukken groter. Reken dat na voor je er een toevoegt.
5. Nu nog vast op Rainibe: `kbStukProef` (zijn testlevels) en het vinkje "Rainibe pages" in de lobby (`stukZeker`, alleen als Rainibe aanstaat). Maak die algemeen bij de tweede.
6. Het beeld is in drie stroken gescheurd op vaste hoogtes (`kbScheur`, 58 tot 134 px). Kijk bij een laag of breed beest of elke strook iets laat zien.
7. Het Apps Script hoeft niet meer te veranderen: `PP_STUK` neemt elke id van kleine letters.
8. Proeven: `node tools/killbook_test.js --deel stuk` en `--deel spel`, samen `node tools/mptest.js --killbook --spelers 2`. Bekijk zelf de plaatjes van 1 tot 6 stukken en de film.

## Bestaande spelers

- Het Kill Book telt sinds 28-12-2026. Wie hem daarna doodde (op dit apparaat of volgens het tabblad Kill Book) heeft de naam vanzelf: `kbStukken` telt een kill als het eerste stuk.
- Voor kills van daarvoor is er een spoor: `reinierKist` in de kolom `extra` van de testerlog (het team opende een baaskist; sinds 24-12-2026 of iets eerder, en ook de kist van N'dondo telt mee).
  Een rij in het tabblad Kill Book (naam, id, 1, 0) geeft die speler de naam. Schrijf alleen in de Sheet na toestemming van Tom, en zet geen testernamen in de repo.
