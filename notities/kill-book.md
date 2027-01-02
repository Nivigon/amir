# Kill Book: het boek met alle vijanden, en de knoppen in de menubalk

Stand 28-12-2026: **gebouwd** (stap 1, 2 en 3), kop `// ---- het Kill Book` in `index.html`, alles onder `KB` en `kb*`. Sinds 29-12-2026 ook de guide van Rainibe in zeven stukken (`KBS`, zie "De gescheurde bladzijde"); de andere elites en de bazen nog niet (zie onderaan).
De killteller zit er sinds dezelfde dag in; op testernaam telt hij pas als het Apps Script hem kent (zie "De killteller"). De tab Guides in de shop wacht op het Apps Script (`notities/play-points.md`, stap 5).
Proef: `node tools/killbook_test.js [--deel spel|menu|tel|stuk]`, samen `node tools/mptest.js --killbook --spelers 2`, alles `node tools/test.js killbook`.

**Nieuwe stijl (1-1-2027)**: kleiner in het spel, tabbladen links, andere letters. Overal (`BOEK.overal`); zie `notities/quests.md`. Wat hieronder over het uiterlijk staat (de lijst links in twee kolommen, Homemade Apple, de maat) is de oude stijl.

## Besloten door Tom
- Een boek met alle vijanden en hun beschrijving, zoals een pokedex. De naam is **Kill Book**, met een eigen knop (geen tab in het questlog).
- Elke vijand die je doodt komt erin te staan. De beschrijving komt van een guide.
- Een guide koop je met Play Points, en soms valt er een als je hem nog niet hebt.
- Na de tutorial (The Snake Pit) krijg je alle beesten gratis. In The Back Streets verdien je na elk level een beschrijving.
- Guides van elites en bazen zijn een extreem zeldzame drop, voorlopig alleen in Survival of de andere single player campagnes, niet in The Back Streets of het begin (voor de stukken van Rainibe vervangen: die vallen overal, 29-12-2026). Ze zijn **alleen een drop**, niet te koop met Play Points.
- **Nog geen guides van elites en bazen zonder zijn toestemming**: geen beschrijving, geen drop en geen dropkans. Voor Rainibe gaf Tom die op 29-12-2026.
- Het opengeslagen boek is het zwarte boek van de knop, opengeslagen (voorstel A; vervangt het tijdelijke uiterlijk). Afgevallen: B, een houten trofeeenkast met vakjes.
- Het plaatje: `design/killbook/kill_book.webp` (zwart leer met schedel), zoals het is, ook op de knop. Bron: `design/killbook/bron/` (het linker boek van de plaat).
- Het questlog krijgt ook zijn knop: het open boekje (`design/missie/questlog.webp`), toets **L**, naast de tas.
- De toetsen moeten goed te zien zijn, misschien bij mouse-over.

## De knoppen
- Van links naar rechts: Kill Book (**K**), questlog (**L**), tas (**I**). De volgorde staat in `MB_RIJ`, los van waar de regel in `MENUBALK` gemaakt is. Hoe een regel werkt: `notities/tassen.md`.
- **Hooguit een open.** `kbWissel`, `misLogWissel` en de tas sluiten elkaar; met K, L en I ga je van het ene naar het andere scherm, Esc sluit. Dood, gewonnen, de winkel of
  het paneel van een straat sluit het boek en het questlog vanzelf (`kbWacht`).
- Alleen speelt het spel niet door terwijl het boek open is, samen wel (`kbPauze`): daar denkt de host voor iedereen.
- Het questlog staat in elk level en is zonder missie leeg ("You have no missions."); de missie zelf is `MIS`, `notities/joyembe.md`.
- De oude functies van K zitten nu op **Shift+K**: `bavSchudNu` in de sandbox en `bnKleurWissel` in Test 94.
- In het hoofdmenu staat de knop `#btnkillbook` bij de Play Points Shop.

## De uitleg (31-12-2026)
Tom wil dat een speler leest wat het Kill Book is, dat er tips in staan en hoe je het vult. De teksten staan bij elkaar in `KB` (`uitleg`, `wat`, `stappen`, `koop`) en in `TAAL_NL`; het zijn voorstellen van Claude.
- **Bij mouse-over**: `KB.uitleg`, twee korte zinnen, op het kaartje van de menubalk (`mbKaart`, klasse `lang`). Alleen in het spel: in het hoofdmenu wil Tom geen mouse-over, daar legt het boek zelf het uit.
- **In het boek**: een bladzijde "What is the Kill Book?" (`kbUitlegBlad`, `kbKeus` is dan leeg). Uit het hoofdmenu opent het boek daar altijd, in het spel alleen zolang het leeg is; anders opent het op de nieuwste vijand. Het rode vraagteken naast de titel brengt je er altijd terug.
- De zin over kopen staat er alleen als de tab Guides er is (`pp.gidsen`). Verandert hoe je een guide krijgt (zie "Later"), pas dan `KB.uitleg` en `KB.stappen` aan.

## Het boek
- **Wie erin staat**: `KB.soorten`, 17 stuks: 6 beesten, 7 bandieten, 4 elites (Gilded Spitter met alleen `tba`, Elite Guard, Rainibe, War Veteran (codenaam Reinier), N'dondo). Niet wat alleen in het Test Lab staat: de panter, de baviaan, Nyundo, Murghtaan,
  Reina, de caracal en Joyembe. Een vijand erbij: een regel in `KB.soorten`, een tak in `kbSoort`, een regel in `tools/killbook_portret.py` (maakt `design/killbook/portret/<id>.webp`)
  en daarna `gen-offline-manifest.py`.
- **Drie standen** (`kbStand`): silhouet met ???, gedood (beeld en naam), guide (beschrijving, zwakke plek, lore). Een guide van een vijand die je nog niet doodde laat de bladzijde al zien, met "Not killed yet."
- Een elite heeft `elite: true` en geen tekst, zak of prijs, en de bladzijde zegt niet dat er een guide zou kunnen zijn. Uitzondering: een elite met `stukken` (nu Rainibe), zie "De gescheurde bladzijde".
- **De kill** komt uit `vijandDood` (`kbKill`), een keer per vijand (`kbGeteld`). Samen telt hij voor wie de laatste klap gaf (`mkDoor`, net als de multikill); een gast hoort het met `{t: 'kb', s: id}`.
  Een val of een kei telt samen voor niemand. De sandbox en de Test van de Maker tellen niet mee.
- **Bewaard** per testernaam op het apparaat (`amir.killbook.<naam>`, `kbO`): `g` gedood, `b` guide gevonden, `z` de knikkerzakken, `n` nieuw en nog niet bekeken, `k` guides waarvan je het al weet, `l` de knop licht op, `t` hoe vaak je hem doodde, `d` hoe vaak hij jou, `w` wat nog niet in een logregel zat.
- **Het geschilderde boek** (Tom koos voorstel A, 28-12-2026): `design/killbook/open_boek.webp` (`KB.beeld`), gemaakt door `tools/killbook_boek.py` uit twee Grok-platen in `design/killbook/bron/`.
  De schedel op de rug komt van de tweede plaat, want Grok liet hem op het boek weg. `KB.maat` is het boek zelf, `KB.uit` hoeveel de schedel er boven en het lint er onder uitsteekt,
  `KB.vlak` waar de twee bladzijden liggen. `kbSchaal` houdt de schedel in beeld en in het spel de menubalk vrij; het lint mag daar over de skillbalk hangen, in het hoofdmenu past het helemaal.
- **De lijst links**: twee kolommen met beeld, naam en in rood hoe vaak je hem doodde. De lore rechts staat in Homemade Apple, het handschrift van het missievenster.
- **Het grote beeld rechts** is hooguit 160 px hoog en 44% breed (`.kbplaat img`; Tom, 28-12-2026: de helft kleiner). Het boek schaalt tot 1,5 keer mee en een scherp scherm verdubbelt dat nog eens,
  dus groter wordt een portret van 440 px hoog wazig.
- **Taal**: `kbToon` en `kbMeldStap` gaan door `tz`, met regels in `TAAL_NL`; een `[V]` in de tekst wordt een toetsje. Namen blijven Engels.
  De beschrijvingen worden een voor een met Tom doorgenomen (Engels en Nederlands, in lijn met de tips van The Back Streets), te beginnen met de bandiet. Klaar sinds 29-12-2026; van de elites heeft alleen Rainibe een tekst (eerste versie, Tom zag hem en had geen opmerkingen). Het boek is algemeen: noem geen los level of modus (Tom, 29-12-2026). **Eenvoudig Engels** (Tom): korte zinnen en gewone woorden, dus "after he hits" en niet "after the crack". Goedgekeurd: Bandit, Whip Man (rechtop is hoog, laag blijven is laag; "borst" en "rug naar je toe" las verwarrend en is ook uit straat 2), Chaser, Shield Bandit, Crossbowman, Cage Man, Jasusi, Sand Snake, Nightfang, Moonwind Viper, Stoneglow, Scorpion, Hyena. Zet een tekst er pas in na zijn akkoord; tot dan blijft die bladzijde Engels.
- De lijst links past net zonder scrollen (twee op een rij). Komt er een rij bij, kijk dan of dat nog zo is: de test meldt het ("elke bladzijde past").

## De guides
`kbGids(id)` leidt af of je hem hebt; alleen wat je vond of kocht wordt bewaard. Daardoor krijgt wie iets al eerder haalde zijn guides vanzelf.
- **Beesten**: The Snake Pit uitgespeeld (`slangHeeft`), alle zes in een keer.
- **Bandieten**: het veld `gids` is de straat van The Back Streets (0 tot 6; straat 7, Sinister Dealings, is Jasusi), op het paneel met de beloningen (`wijkToon`).
- **Drop**: een knikkerzak per vijand van `KB.zak` (40, voorstel van Claude, niet doorgerekend), die blijft bestaan tussen potjes. Alleen als je de guide nog niet hebt.
- **Kopen**: tab Guides in de Play Points Shop, `gids_<id>`, 5 punten (`KB.prijs` en `PP.prijs`, voorstel). De tab staat er pas als het Apps Script `gidsen: 1` meestuurt (`ppTabs`).
- De designer heeft alle guides (regel `ppHeeft`), zonder dat er iets oplicht.
- De voortgang van The Snake Pit en The Back Streets is per apparaat, het boek per testernaam.

## De gescheurde bladzijde (`KBS`, 29-12-2026)

De guide van een elite is een zeldzaam item dat je bij elkaar spaart (Tom). Nu alleen Rainibe; een elite erbij: `stukken: 7`, `wat`, `zwak` en `lore` in `KB.soorten`, zijn id in `tools/pagina_stuk.py`
en zijn eigen kist (`buitRol`); alle andere bronnen gaan vanzelf (`kbStukKies`).

- **Zeven stukken** van zijn eigen bladzijde, altijd het volgende dat je mist (`KBS.rij`), in de volgorde van Tom: zijn naam (met de kills), zijn verhaal, hoe hij vecht, dan zijn beeld in drie delen (benen, lijf, hoofd met de bijl), en als laatste zijn zwakke plek.
  **De eerste kill geeft altijd zijn naam** (Tom, 29-12-2026): `kbStukken` telt een kill als het eerste stuk, ook van voor deze regel, dus je spaart er dan nog zes. Het plaatje van het item toont zijn naam en krabbels, niet zijn beeld. Links blijft hij een silhouet tot zijn beeld compleet is (`kbSchim`). Wie hem al had gedood, begint bij 1.
- **De kans**: 1 op 8 kisten van Rainibe (`KBS.kans`), uit een knikkerzak in het boek van de host (`z.stuk_reinier`, `kbZak`) die doorloopt tussen potjes.
- **Ook uit andere kisten en de Mystery Bag** (Tom, 29-12-2026; de getallen van Claude): 1 op 25 van de kist van N'dondo (in het venster), een goudkist en de kist van The Heist (ernaast op de grond, `kbStukLos`), samen een zak (`KBS.kist`);
  1 op 10 Mystery Bags (`KBS.mzak`, eigen zak per speler). Uit jouw Mystery Bag is het van jou: daar rolt niemand om.
- **Ook uit de wereld** (Tom, 29-12-2026: "overal eigenlijk, maar heel zeldzaam"): elke menselijke vijand, geen dier of elite, laat 1 op 500 keer een stuk op de grond vallen (`KBS.wereld`, `kbStukMens`, het getal is een voorstel van Claude).
  Eigen zak in het boek van de host (`z.wereld_reinier`). Met E pak je het op; missen meer spelers het nog, dan rollen ze erom.
- **Waar** (`kbStukMag`): overal, ook The Back Streets, The Raid en The Heist; niet in de sandbox, de Maker en de tutorials, en niet te koop. Er valt niets als niemand het kan gebruiken (`kbStukIemand`).
- **Samen** rolt het team erom (`notities/rollen.md`). Wie alle zeven of geen testernaam heeft doet niet mee.
- **Van je account**: het telt zodra je het krijgt (`kbStukKrijg`), kost geen plek, en is niet weg te gooien. `o.s` is het aantal op dit apparaat, de Sheet heeft `stuk:reinier:1` tot `7` (`kbStukSync`, bij het vinden en bij het openen
  van het boek). Zonder het nieuwe stuk Apps Script staan ze alleen op dit apparaat; daarna gaan ze vanzelf mee.
- **In de tas** (`buit_stuk`) klik je erop (`kbStukKlik`): het vliegt naar de knop van het Kill Book. Leven er nog vijanden, dan moet je wachten. Klikte je niet, dan zit het na het potje vanzelf in het boek (`kbInBoek`).
- **Het laatste stuk** geeft de film (`kbFilm`, tijden in `KBS.film`): los, de randen gloeien, ze trillen licht, trekken samen, de scheuren doven, en de bladzijde vliegt naar de knop. Escape, Enter of (alleen solo) spatie slaat over.
  Niet geklikt: dan komt de film in het boek zelf (`o.f`).
- **Het uiterlijk** is zijn gewone bladzijde, letterlijk gescheurd (Tom: geen nieuwe kleuren). In een gat zie je hetzelfde papier in de schaduw. `kbScheur` meet de tekst en legt de scheuren daartussen, dus het klopt in elke taal.
  Heel is hij gelijk aan elke andere bladzijde. De geluiden (geritsel, een zacht akkoord) maakt de browser zelf, net als de tingel van een vondst.
- **Uitproberen** (designer): in de lobby van Survival het vinkje "Rainibe pages" (in elke kist en Mystery Bag, en van 1 op 5 bandieten), in "Rainibe: Test 1" en "Test 2" zit er altijd een in zijn kist, en onderaan zijn bladzijde staan knoppen voor 1, +1, 6 stukken en de film.

## De killteller

Per speler twee getallen per vijand. **Hoe vaak jij hem doodde** staat in het boek onder zijn naam ("Killed 37 times", ook bij een elite) en in de lijst links. **Hoe vaak hij jou doodde**
wordt alleen geteld: de speler ziet het nog niet (Tom, 28-12-2026).

- **Een kill** telt in `kbGedood`, met dezelfde regels als de bladzijde (samen voor wie de laatste klap gaf, niet in de sandbox of de Test van de Maker). Er wordt geteld sinds
  28-12-2026: wie je daarvoor doodde heeft wel een bladzijde maar nog geen aantal.
- **Een dood** telt in `kbDood` (uit `amirSterf`) bij de vijand van de laatste klap, `tlog.dader`. Die komt uit het tweede argument van `tlogHint(naam, vijand)`, vlak voor
  `hurtPlayer`. Een nieuwe aanval van een vijand uit het boek: geef daar de vijand mee, of het id van zijn bladzijde. Een val, een ravijn of een speler in het Duel telt bij niemand.
  Beslist de host over een klap op een gast, dan gaat het id mee in `au2` (`kb`); een dolk draagt het zelf (`d.kb`).
- **Versturen**: nooit een regel per kill. Wat erbij kwam gaat als `kb` mee in de volgende regel van de tester-log (`kbWegVeld`, `tlogVast`):
  `{"k":{"bandit":3},"d":{"cage":1}}`. Het staat dus ook in de kolom `extra`, zonder iets aan het script te doen.
- **Terughalen**: bij het openen van het boek vraagt `kbVraag` de totalen (`?actie=killbook`), hooguit eens per 30 s en alleen als er geen regel onderweg is. Een getal gaat nooit
  omlaag. Een vijand die je op een ander apparaat doodde krijgt hier ook zijn bladzijde. De designer telt ook mee.
- Zonder het script hieronder klopt alles op het apparaat zelf. Wat je speelt voor het script erin staat, telt niet mee in het tabblad (wel in `extra`).

### Het stuk Apps Script

Het hangt aan de Sheet "Amir testers log" (Extensies, Apps Script), naast dat van de Play Points (`notities/play-points.md`: `ppH`, `ppNorm`, `ppTekst` en `ppMetLock` komen daarvandaan).
Het maakt zelf het tabblad **Kill Book**: een rij per speler en vijand, met `gedood` (hij doodde de vijand) en `doodDoor` (de vijand doodde hem). De proef voert precies dit blok uit.

1. In `doPost(e)`, onder de regel `try { ppVerdien(ppH); } catch (x) {}`:

```
  try { kbRegel(ppH); } catch (x) {}
```

2. In `doGet`, naast de regel `if (p.actie === 'pp' ...`:

```
  if (p.actie === 'killbook') return notitieAntwoord(kbLijst(p));
```

3. Onderaan het script:

```js
// ---- het Kill Book: hoe vaak een speler elke vijand doodde, en elke vijand hem (KB in het spel) ----
const KB_TAB = 'Kill Book', KB_KOP = ['naam', 'vijand', 'gedood', 'doodDoor', 'bijgewerkt'];
function kbTab(){
  const ss = SpreadsheetApp.openById(NOTITIE_SHEET);
  let sh = ss.getSheetByName(KB_TAB);
  if (!sh){ sh = ss.insertSheet(KB_TAB); sh.appendRow(KB_KOP); sh.setFrozenRows(1); }
  return sh;
}
function kbRijen(sh){
  const n = sh.getLastRow() - 1;
  return n < 1 ? [] : sh.getRange(2, 1, n, KB_KOP.length).getValues();
}
function kbSchoon(v){ return String(v).replace(/^'/, ''); }
// uit elke regel van de tester-log met een veld kb: optellen; een regel telt een keer (rid)
function kbRegel(h){
  if (!h || h.sleutel !== 'amir-tester-2026' || !h.kb) return;
  const naam = ppNorm(h.tester), k = h.kb.k || {}, d = h.kb.d || {};
  const getal = v => Math.max(0, Math.min(5000, Math.floor(Number(v)) || 0));
  const ids = Object.keys(Object.assign({}, k, d)).filter(id => /^[a-z]{2,20}$/.test(id)).slice(0, 60);
  if (!naam || !ids.length) return;
  ppMetLock(() => {
    const c = CacheService.getScriptCache();
    if (h.rid && c.get('kb' + h.rid)) return;
    const sh = kbTab(), rijen = kbRijen(sh), nu = new Date();
    for (const id of ids){
      const i = rijen.findIndex(r => kbSchoon(r[0]) === naam && r[1] === id);
      if (i < 0) sh.appendRow([ppTekst(naam), id, getal(k[id]), getal(d[id]), nu]);
      else sh.getRange(i + 2, 3, 1, 3).setValues([[(Number(rijen[i][2]) || 0) + getal(k[id]), (Number(rijen[i][3]) || 0) + getal(d[id]), nu]]);
    }
    if (h.rid) c.put('kb' + h.rid, '1', 21600);
  });
}
// doGet: actie=killbook, de totalen van een speler
function kbLijst(p){
  const naam = ppNorm(p.naam), kb = { k: {}, d: {} };
  if (!naam) return { ok: false };
  for (const r of kbRijen(kbTab())) if (kbSchoon(r[0]) === naam){ kb.k[r[1]] = Number(r[2]) || 0; kb.d[r[1]] = Number(r[3]) || 0; }
  return { ok: true, kb };
}
```

4. Opslaan, en dan **Implementeren, Implementaties beheren**, potloodje bij de bestaande implementatie, **Versie: Nieuwe versie**, Implementeren (zo blijft de URL hetzelfde).

## Later, NIET bouwen

Hoe we de volgende bedenken en bouwen: `notities/killbook-overdracht.md`.

**Guides van N'dondo, de Elite Guard en de bazen**: eerst moet die van Rainibe bevallen, en elke tekst gaat langs Tom. Besproken voor de Elite Guard, die geen kist heeft: 1 op 40 kills per stuk, op de grond met "[E] Pick up".

**Heel zeldzame wezens**: Tom werkt eraan (29-12-2026). Ze horen niet bij de bekende vijanden, maar hun bladzijde werkt als die van een elite: zeven stukken, met een iets grotere kans in de wereld. De code kan dat al: een soort met `stukken: 7` in `KB.soorten` heeft per bron een eigen zak, en met `vaker: { wereld: 350 }` een eigen kans. Ze staan vooraf in het boek als schaduw met ???, zoals elke andere vijand (Tom, 29-12-2026). Het getal is een voorstel. De eerste is de Mfezi (`notities/slangen.md`).

**Gewone vijanden**: Tom wil dat je hun guide gewoon bij de eerste kill krijgt (29-12-2026). Nog niet gebouwd; dan vervallen de drop van 1 op 40, de tab Guides in de shop en de guides als beloning van een straat.
