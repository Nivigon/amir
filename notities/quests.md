# Quests: krijgen, onderweg, inleveren (`QST`) en de nieuwe boeken (`BOEK`)

Gebouwd op 1-1-2027 in **Stad 30: Bitter Medicine** (`STAD_30`), na een ontwerpronde met Tom. Kop: `// ---- quests`. Test: `node tools/quest_test.js [--deel quest|log]`.

## Besloten door Tom (1-1-2027)
- Wie een quest geeft heeft een **!** boven het hoofd. Een **ding** dat een quest geeft heeft zelf het !, op de grond en in een winkel. Verkoopt Jeradi de
  envelop, dan staat het ! op de envelop en niet boven Jeradi (`.qmerk`: in zijn kistje en in de keuze bij hem; in de tas houdt de envelop zijn ! tot hij open is).
- Het questlog is het bruine open boek met het rode lint (Grok 7cc84b8f-699a-4a0c-8fbb-e6d8ce86b612). WASD is navigeren, **E is kiezen**. Hooguit 10 quests. Geen portret.
- De Mystery Mission kun je niet opgeven.
- Letters en siersels (variant B): titels Grenze Gotisch, tekst Faustina, een strook geverfde stof langs de bladzijde, om en om gekleurde regels.
- Het Kill Book krijgt dezelfde stijl, in het spel kleiner, met **tabbladen links onder elkaar**: Beasts, Outlaws, Elites, Items. Helemaal naar links (A) brengt je op de
  tabbladen, omhoog en omlaag wisselt. **Items gaat nog niet live**, de code is er klaar voor. Het handschrift onderaan is Fondamento, want Homemade Apple was onleesbaar.

## Keuzes van Claude
De tekens: goud ! nieuw, grijs ? bezig, goud ? inleveren, drie puntjes alleen praten (`praatWolkTeken(x, voet, A, soort)`). De teksten van Bitter Medicine, de beloning
(25 goud plus een van twee), "Bibi Shani will remember this", de regel rechtsboven (`questSpoor`, hooguit `QUEST_SPOOR`), en dat E in het venster de eerste halve seconde
niets doet (`QUEST_WACHT`), zodat je niet per ongeluk aanneemt.

## Hoe het werkt
- **Een level** zet `quests: ['medicijn']` (en `questPlek` voor de plekken, `shaniBuiten` om Bibi Shani op straat te zetten, `boeken: true` voor de nieuwe boeken).
  Een nieuw veld moet ook in de normaliser bij `missie: !!o.missie`, anders valt het stil weg.
- **Een quest** is een regel in `QUESTS`: `gever`, `vraag`, `log`, `stappen` (`t` lang, `kort` in de lijst, `af` als hij klaar is), `toon`, `onderweg`, `dank`, `na`, `goud`, `keuze`
  (twee uit `ISLOT`), `ding`, en `start`, `dood`, `weg` voor wat er in de wereld gebeurt. De stand staat in `qst[id]`: `fase` nieuw, bezig, klaar, gedaan.
- **Een vijand van een quest** krijgt `s.qst = id`; `vijandDood` roept `qstKill`. `s.slaapt` (px) laat een slang liggen tot Amir zo dichtbij is.
- **Een ding van een quest** staat in `INV_DING` met `quest`, kost geen plek, valt niet weg te gooien (`invVast`) en ligt als `losTas` met `{ ding }`.
- **Inleveren**: `qvOpen` met fase klaar; eerst een van de twee kiezen, dan `qstLever`. Past het niet in de tas, dan gaat het niet door.
- **Het questlog** (`qb*`) leest `questLijst()`: de quests van het level en de Mystery Mission via `misQuest` (een vertaalslag, `MIS` zelf is niet veranderd).
- Dood of opnieuw beginnen zet alles terug (`qstReset`). Niets wordt bewaard tussen potjes, ook niet wat Shani onthoudt.
- **Alleen solo**, met een uitzondering: in Survival en Co-op loopt The Snake in the Jar (`slqAan`, `notities/mfezi-quest.md`). In de sandbox is `qstAan()` uit.
- **Taal**: knoppen, stappen en kopjes staan in `TAAL_NL`; wat iemand zegt blijft Engels (`notities/taal.md`).

## De nieuwe stijl aan of uit
**Overal aan** sinds 1-1-2027 (Toms keuze): `BOEK.overal = true`, ook in het hoofdmenu, Survival en Co-op. Met `false` zie je de nieuwe boeken alleen in een level met `boeken: true`.
De oude stijl staat nog in de code (`misLogInhoud`, `#mislog`, de tak zonder `kbNb`); bevalt de nieuwe, ruim hem dan op. In Co-op schuift het Kill Book op als de
teamgenoten links over de tabbladen zouden staan (`kbSchaal`). Alleen staat het spel stil zolang het questlog open is, samen loopt het door.

**Items aanzetten**: vul `KB.dingen`, haal `uit: true` weg bij het tabblad `ding` in `KB.tabs`, en roep `kbGedood(id)` aan waar een speler een ding krijgt.

## Beelden
`tools/quest_bak.py` maakt Shani's gezicht (uit haar praatfilmpje), de kralenring, haar venster (dat van de missie met bruin leer) en het boek. `tand.webp` is een hoektand uit de
schedel van het Kill Book. Lettertypen: `design/fonts/faustina.woff2` en `kb-schrift.woff2` (Fondamento Italic, onder een andere naam omdat de licentie dat bij een deelset vraagt), met hun OFL ernaast.

## Nog niet
- Samen spelen: een neemt aan voor het team, tellen samen, ieder haalt zijn eigen beloning (voorstel).
- Een stem voor Shani's zinnen (vraagt Toms ja), en gevolgen van "will remember this".
