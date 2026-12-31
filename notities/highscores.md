# Highscores per team in Co-op Survival (`HS`)

Een team is een combinatie van spelers: de namen uit de lobby (`mpSpelerNoem`), op het alfabet, met ` + ` ertussen
(`hsTeam`). Alleen spelen (Co-op solo) is een team van een. Hoofdletters tellen niet (`hsSleutel`), dus "Gissa + Tom" en
"gissa + tom" zijn hetzelfde team. Typ in de lobby dus altijd dezelfde naam, anders word je een nieuw team.

- De regel `eind` van de tester-log krijgt `team` en `map` mee (in `tlogCoop`). De designer logt nu ook, met als naam
  `designer` (`tlogAan`, `tlogWie`); de vraag na het potje (sterren) krijgt alleen een tester.
- De Apps Script houdt op het tabblad **Highscores** per team de beste score bij (de Co-op episode niet).
- Op het eindscherm van Co-op Survival: de beste van dit team en het record van iedereen (`hsEindToon`). Het potje dat net
  klaar is telt meteen mee, ook als de regel nog in de wachtrij staat (`hsMetEigen`).
- Onder Multiplayer de knop **High scores** (`hsOverzicht`): elk team met zijn score, ronde en map, teams waar jouw
  lobbynaam in zit licht op, en onderaan het beste team per aantal spelers.
  Het Apps Script doet een paar seconden over zijn antwoord, dus het scherm Multiplayer haalt de lijst al op zodra het
  opengaat (`hsVooruit`, vanuit `showMenu`), en de laatst opgehaalde lijst blijft op het apparaat bewaard (`HS_OPSLAG`,
  `hsBewaard`): die staat meteen in beeld met "(updating...)" en de nieuwe komt eroverheen (`hsOverzichtVul`).
- Logt niemand in het team (geen tester en geen designer), dan komt het potje er niet in. Speel je met elkaar, dan sturen
  allebei de apparaten de uitslag; dat geeft niets, er blijft per team alleen de hoogste staan.

Namen om op te grepen: `HS`, `hsTeam`, `hsVraag`, `hsEindToon`, `hsOverzicht`, `mphs`.

## Het stuk Apps Script

Het script hangt aan de Sheet "Amir testers log" (Extensies, Apps Script). Erbij nodig:

1. Bovenaan in de bestaande `doPost(e)`, naast de regel van de notities (deze regel gaat daarna gewoon door, de regel komt
   dus ook nog in de log):

```js
  try { const h = JSON.parse(e.postData.contents); if (h && h.soort === 'eind' && h.team && !h.epLevel && h.sleutel === 'amir-tester-2026') hsRegel(h); } catch (x) {}
```

2. In de bestaande `doGet`, naast de regel `if (p.actie === 'open') ...`:

```js
  if (p.actie === 'scores') return notitieAntwoord({ ok: true, scores: hsLijst() });
```

3. Onderaan het script:

```js
// ---- highscores per team in Co-op Survival (HS in het spel) ----
const HS_TAB = 'Highscores';
function hsTab(){
  const ss = SpreadsheetApp.openById(NOTITIE_SHEET);
  let sh = ss.getSheetByName(HS_TAB);
  if (!sh){
    sh = ss.insertSheet(HS_TAB);
    sh.appendRow(['sleutel', 'team', 'spelers', 'score', 'ronde', 'kills', 'tijd_s', 'map', 'wanneer', 'logger']);
    sh.setFrozenRows(1);
  }
  return sh;
}
function hsRegel(d){
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = hsTab(), team = String(d.team).slice(0, 120), k = team.toLowerCase().replace(/\s+/g, ' ').trim();
    const score = Number(d.score) || 0, n = sh.getLastRow() - 1;
    const rij = [k, notitieVeilig(team), team.split(' + ').length, score, Number(d.ronde) || 0, Number(d.kills) || 0,
      Number(d.duur_s) || 0, notitieVeilig(d.map), notitieVeilig(d.gespeeld), notitieVeilig(d.tester)];
    const keys = n > 0 ? sh.getRange(2, 1, n, 1).getValues().map(r => String(r[0])) : [];
    const i = keys.indexOf(k);
    if (i < 0) sh.appendRow(rij);
    else if (score > Number(sh.getRange(i + 2, 4).getValue())) sh.getRange(i + 2, 1, 1, rij.length).setValues([rij]);
  } finally { lock.releaseLock(); }
}
function hsLijst(){
  const sh = hsTab(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 10).getValues()
    .map(r => ({ team: String(r[1]).replace(/^'/, ''), score: Number(r[3]) || 0, ronde: r[4], kills: r[5], tijd: r[6], map: String(r[7]), wanneer: String(r[8]) }))
    .sort((a, b) => b.score - a.score);
}
```

4. Opslaan, en dan **Implementeren, Implementaties beheren**, potloodje bij de bestaande implementatie, **Versie: Nieuwe
   versie**, Implementeren (zo blijft de URL in `TLOG.url` hetzelfde, zie `notities/designer-notities.md`).

Zolang het script dit nog niet kent, zegt het eindscherm alleen de score van dit potje en het overzicht "No connection".
Potjes van voor deze stap staan niet in de lijst: het tabblad begint leeg.

## Het eindscherm (een regel, niet twee)

Het eindscherm van Co-op Survival heeft een regel high score en een regel record (`hsEindToon`). De high score is die van
dit team uit de Sheet, solo op je naam: de naam uit de lobby, en zonder lobbynaam die van de tester-log (`hsTeam`), niet de
naam van de outfit. Of het een nieuwe is, vergelijkt hij met de lijst van voor het potje (`HS.voor`, gevraagd in
`mpCoopStart`): bij het einde vragen is te laat, want de regel van dit potje kan er dan al in staan. Logt er niemand of is
er geen verbinding, dan de lokale high score van dit apparaat (`mpcEindSleutel`), met "(this device)" erbij.

## The Raid: de top 3 per aantal spelers, op ronde (`RAIDKAART`, 03-12-2026)

The Heist (13-12-2026) heeft dezelfde kaart en dezelfde lijst op ronde, met zijn eigen uitleg en doel: elke map in
`RAIDKAART.teksten` doet mee (`raidMapNu` zegt welke nu geldt), en `heist` staat in `HS_MAPS`. Het script hoeft er niets
voor te weten: het bewaart per team en map.

Gevraagd: op The Raid is het doel zo lang mogelijk overleven, dus de lijst staat op **ronde** en bij een gelijke ronde op
score (`raidBeter`). Eerst altijd het record van jullie team ("Our record", solo "Your record": de ronde en de plek, bijvoorbeeld "Round 7 #2 of 5";
"none yet" als jullie er nog niet op staan), dan de top 3 van alle teams met evenveel spelers (solo, 2, 3, 4; `raidLijst`,
`raidTopVul`), waarin je eigen team oplicht. Een team is hetzelfde als hierboven (`hsTeam`).

- **Lobby** (`raidKaartLobbyToon`, vanuit `mpLobbyToon` en `mpKnoppen`): zodra de map The Raid is, staat links boven de
  kaartjes van het team (solo: naast je eigen Amir, in `#mpteamkol`) een kaart met de uitleg en de top 3 voor het aantal
  spelers dat nu in de lobby zit. Bij de host en bij elke gast. Met vier spelers past hij in het vlak boven de drie
  kaartjes (nagemeten op 1280x720, 1366x768 en 1920x1080).
- **Laadscherm** (`raidLaadToon`, vanuit `laadPoort`): rechtsboven dezelfde kaart, voor iedereen, ook wie de lobby
  oversloeg (Random map, Rejoin). Het laadscherm van Co-op staat er altijd minstens `LAAD.coopMin` (10) s, ook bij opnieuw
  spelen in dezelfde map (zie `notities/laadpoort.md`).
- **In het spel** (`raidKaartSpelStap`, vanuit `mpCoopHud`): onder de score een regel "Defend the chief's house · Best:
  round 9" (`#mpdoel`).
- **Eindscherm** (`raidEindToon`, in `mpcEindToon`): in plaats van de regels high score en record een regel met de beste
  ronde van dit team ("New best for your team! (previous: round 9)") en de top 3 met dit potje erin. Telt het potje niet
  (niemand logt), dan de high score van dit apparaat zoals op de andere maps, en de top 3 zonder dit potje.

**Het Apps Script** moet hiervoor de lijst per map bijhouden (het tabblad **Highscores per map**). Zolang het dat niet
doet, zegt de kaart "No raids yet" (het script antwoordt wel, maar zonder `perMap`). Erbij:

1. In `doPost(e)` de regel van de highscores wordt:

```js
  try { const h = JSON.parse(e.postData.contents); if (h && h.soort === 'eind' && h.team && !h.epLevel && h.sleutel === 'amir-tester-2026'){ hsRegel(h); hsMapRegel(h); } } catch (x) {}
```

2. In `doGet` de regel van de scores wordt:

```js
  if (p.actie === 'scores') return notitieAntwoord({ ok: true, scores: hsLijst(), perMap: hsMapLijst() });
```

3. Onderaan het script:

```js
// ---- de beste per team en per map (The Raid: op ronde, dan score) ----
const HS_MAP_TAB = 'Highscores per map';
function hsMapTab(){
  const ss = SpreadsheetApp.openById(NOTITIE_SHEET);
  let sh = ss.getSheetByName(HS_MAP_TAB);
  if (!sh){
    sh = ss.insertSheet(HS_MAP_TAB);
    sh.appendRow(['sleutel', 'team', 'spelers', 'map', 'ronde', 'score', 'kills', 'tijd_s', 'wanneer', 'logger']);
    sh.setFrozenRows(1);
  }
  return sh;
}
function hsMapRegel(d){
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = hsMapTab(), team = String(d.team).slice(0, 120), map = String(d.map || 'dye').slice(0, 20);
    const k = team.toLowerCase().replace(/\s+/g, ' ').trim() + '|' + map;
    const ronde = Number(d.ronde) || 0, score = Number(d.score) || 0, n = sh.getLastRow() - 1;
    const rij = [k, notitieVeilig(team), team.split(' + ').length, notitieVeilig(map), ronde, score, Number(d.kills) || 0,
      Number(d.duur_s) || 0, notitieVeilig(d.gespeeld), notitieVeilig(d.tester)];
    const keys = n > 0 ? sh.getRange(2, 1, n, 1).getValues().map(r => String(r[0])) : [];
    const i = keys.indexOf(k);
    if (i < 0) { sh.appendRow(rij); return; }
    const oud = sh.getRange(i + 2, 5, 1, 2).getValues()[0];
    if (ronde > Number(oud[0]) || (ronde === Number(oud[0]) && score > Number(oud[1]))) sh.getRange(i + 2, 1, 1, rij.length).setValues([rij]);
  } finally { lock.releaseLock(); }
}
function hsMapLijst(){
  const sh = hsMapTab(), n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 10).getValues()
    .map(r => ({ team: String(r[1]).replace(/^'/, ''), map: String(r[3]).replace(/^'/, ''), ronde: Number(r[4]) || 0, score: Number(r[5]) || 0 }));
}
```

4. Opslaan en **Implementeren, Implementaties beheren**, potloodje, **Versie: Nieuwe versie**, Implementeren. Het tabblad
   begint leeg: potjes van daarvoor staan er niet in.

## Het wapen solo, en de top 3 op het eindscherm (04-12-2026)

Gevraagd: bij de solo scores zien of het Mkuki (de speer) of Bhubesi (de stokken) was, en op het eindscherm een top 3.

- De regel `eind` krijgt `wapens` mee (`hsWapens`, in `tlogCoop`): per speler `mkuki`, `bhubesi` of `mwenge` (Torch), in de volgorde van de
  namen in `hsTeam`, met ` + `. Niet `wapen`: dat veld bestaat al in de log (het eigen wapen, uit `tlogInfo`).
- Een solo team heet op elk scorebord "Tom (Mkuki)", "Tom (Bhubesi)" of "Tom (Torch)" (`hsNaam`, `HS_WAPEN`): in het overzicht High scores, de regel
  per aantal spelers eronder, de top 3 van The Raid en de top 3 op het eindscherm. Een team van meer spelers blijft de
  namen. De beste per team blijft een regel: speel je solo met de stokken een hogere score dan met de speer, dan staat er
  Bhubesi bij. Een regel van voor deze stap heeft geen wapen en staat er zonder haakjes.
- Op het eindscherm van Co-op Survival (niet The Raid, die had er al een) staat onder het record de top 3 van alle teams
  met evenveel spelers, op score, met dit potje erin als het telt (`hsEindTop`).

**Het Apps Script** moet het wapen opslaan en teruggeven. Zolang het dat niet doet, staan de namen er zonder wapen.

1. Op beide tabbladen (Highscores en Highscores per map) in cel K1 de kop `wapen` typen.
2. In `hsRegel` en in `hsMapRegel` achteraan de `rij` erbij: `, notitieVeilig(d.wapens || '')` (na `notitieVeilig(d.tester)`).
3. In `hsLijst` en in `hsMapLijst` de `getRange(2, 1, n, 10)` wordt `getRange(2, 1, n, 11)`, en in de `map` erbij:
   `wapen: String(r[10] || '').replace(/^'/, '')`.
4. Opslaan en **Implementeren, Implementaties beheren**, potloodje, **Versie: Nieuwe versie**, Implementeren.

## The Raid: elk potje telt apart in de top 3 (05-12-2026)

Gevraagd: de top 3 van The Raid is van alle potjes, niet van alle teams. Speelt hetzelfde team drie keer het best, dan
staat het er drie keer in. Het eigen record ("Your record", "Our record") staat er altijd boven, ook als de top 3 van
anderen is of er voor dit aantal spelers nog niets is, zodat je ziet waar je naartoe werkt.

- In het spel (`raidLijst`): geen samenvoegen per team meer. Het potje dat net klaar is komt er als eigen regel bij (niet
  twee keer als de Sheet hem al heeft: zelfde team, ronde en score). Het record van een team is zijn beste regel, en de
  plek ("#2 of 7") telt nu potjes.
- Het script bewaart per team en map de beste `RAIDKAART.perTeam` (3) potjes, niet een. Meer hoeft niet: meer dan drie van
  een team komen nooit in een top 3. Speel je met twee apparaten, dan sturen allebei de uitslag; een potje met dezelfde
  ronde, score en kills van hetzelfde team komt er maar een keer in.
- Potjes van voor deze stap zijn weg: het tabblad hield er per team maar een. Vanaf nu komen ze er los in.

**Het Apps Script**: vervang de functie `hsMapRegel` door deze (de rest blijft):

```js
const HS_MAP_PER = 3;   // zoveel potjes per team en map (RAIDKAART.perTeam in het spel)
function hsMapRegel(d){
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = hsMapTab(), team = String(d.team).slice(0, 120), map = String(d.map || 'dye').slice(0, 20);
    const k = team.toLowerCase().replace(/\s+/g, ' ').trim() + '|' + map;
    const ronde = Number(d.ronde) || 0, score = Number(d.score) || 0, kills = Number(d.kills) || 0, n = sh.getLastRow() - 1;
    const rij = [k, notitieVeilig(team), team.split(' + ').length, notitieVeilig(map), ronde, score, kills,
      Number(d.duur_s) || 0, notitieVeilig(d.gespeeld), notitieVeilig(d.tester), notitieVeilig(d.wapens || '')];
    const alle = n > 0 ? sh.getRange(2, 1, n, 7).getValues() : [];
    const van = [];   // de regels van dit team: [rijnummer, ronde, score]
    for (let i = 0; i < alle.length; i++){
      const r = alle[i];
      if (String(r[0]) !== k) continue;
      if (Number(r[4]) === ronde && Number(r[5]) === score && Number(r[6]) === kills) return;   // hetzelfde potje van het andere apparaat
      van.push([i + 2, Number(r[4]) || 0, Number(r[5]) || 0]);
    }
    if (van.length < HS_MAP_PER){ sh.appendRow(rij); return; }
    van.sort((a, b) => a[1] - b[1] || a[2] - b[2]);   // de slechtste eerst
    const z = van[0];
    if (ronde > z[1] || (ronde === z[1] && score > z[2])) sh.getRange(z[0], 1, 1, rij.length).setValues([rij]);
  } finally { lock.releaseLock(); }
}
```

Daarna **Implementeren, Implementaties beheren**, potloodje, **Versie: Nieuwe versie**, Implementeren. `hsMapLijst` hoeft
niet anders: die geeft al elke regel terug.

## Elke map een eigen lijst (06-12-2026)

Gevraagd: een score op Ishmul staat in een andere lijst dan een op The Raid of The Dye Yard. Overal waar een highscore
staat, is het nu die van de map (`hsOpMap`, `HS_MAPS`, `hsKaart`):

- De lijst van een map komt uit allebei de tabbladen: het oude **Highscores** (de beste van een team, met de map waarop die
  viel) en **Highscores per map**. Per team de beste op die map, op score; The Raid op ronde (`raidBeter`). Zo telt ook een
  score van voor 03-12 nog mee op zijn eigen map.
- **Eindscherm**: de high score van het team, het record ("Record on this map") en de top 3 ("Top 3 solo on this map") zijn
  van de map van het potje. Een lijst die na het potje opgehaald is, laat het potje van nu weg (`hsZonder`).
- **Overzicht High scores**: bovenaan een knop per map (`HS.tab`, eerst de map van de lobby), daaronder de lijst en de
  beste per aantal spelers van die map. Bij The Raid staat Round voor Score.

Het Apps Script hoeft hiervoor niet anders.

## Torch telt mee, en waarom solo scores laag lijken (31-12-2026)

Potjes met Torch tellen mee (Tom). Voor die tijd bleef het veld `team` in de log leeg, dus die potjes staan in geen lijst.
Nagekeken in de log van 27-11 tot 31-12: het Apps Script heeft het tabblad **Highscores per map** en de kolom `wapen` nog niet (de stappen
hierboven zijn nooit gezet). Zolang dat zo is bewaart de Sheet per naam een score over alle maps samen, blijft de top 3 van The Raid leeg en
komt "(Torch)" niet achter de naam. Wie onder wisselende lobbynamen speelt, krijgt per naam een eigen regel. Oude potjes zijn uit de log terug
te halen (score, ronde, map en wapen staan erin). De nieuwe opzet staat op Toms ideeënlijst.
