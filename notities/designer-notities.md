# Notities van de designer en de testers (`NOTE`)

Voor de designer en elke tester die zijn naam invulde (`noteMag`, `body.metnotitie`, de klasse `noteMetRol`; sinds 27-12-2026). Bij een tester staat zijn naam
voor de tekst in de Sheet, zoals `[gijs] de speer is weg` (`noteVan`); daar hoeft het Apps Script niet voor bijgewerkt. De teller Open notes blijft alleen voor de designer. Rechtsboven in beeld staat een klein potloodknopje (`#notknop`),
in het menu en midden in een level. Klein eronder staat de sneltoets: **T** (`NOTE.toets`, `#nottoets`). Die opent het vak met de
cursor erin; de T zelf komt niet in de tekst. Typ wat je zag en druk **Enter**: verstuurd, het vak is dicht en je speelt verder (de T
is dan even een groen vinkje). Shift+Enter is een nieuwe regel, Esc sluit zonder versturen (wat je typte blijft staan), Enter in een leeg vak sluit ook.
**Bug** of **Improvement** kies je met de muis; hij onthoudt de laatste keuze. T was de enige vrije letter naast WASD en F; in de Level Maker
blijft T testen, in een tekstvak is het een letter. Openen laat alle toetsen los (ook een vastgehouden F), zodat er niets blijft hangen; alleen de auto-run (N, Shift+N) blijft aan: samen rent hij door terwijl je typt, tot een treffer, alleen gaat hij verder zodra het vak dicht is. Het level, de modus, de plek (`world`) en de schermmaat gaan vanzelf mee. Typen gaat niet
naar het spel. Alleen spelend staat het spel zolang stil, samen loopt het door. De toets komt binnen via `noteToets`, de eerste luisteraar van allemaal, zodat hij ook werkt op een scherm
dat zelf alle toetsen opvangt (het laadscherm van een straat, de les van Z); na het sluiten gaat de focus terug naar waar hij was. Links van het potloodje
staat "Shift T: bugs and suggestions" (`#nottip`, niet op een smal scherm).

## Een schermafdruk erbij

**Shift+T** opent het vak met een schermafdruk van het spel er al bij; met gewoon T zet je hem aan met de knop **Add screenshot** (nog een klik haalt
hem weg). Het is het beeld van het moment dat het vak openging, dus het maakt niet uit hoe lang je typt. Met een foto mag de tekst leeg blijven.
Alleen het doek van het spel staat erop: menu's, winkels en andere HTML niet. Plak daarvoor een eigen schermafdruk in het vak (Windows+Shift+S, dan
Ctrl+V); dat werkt ook in het menu.

De foto is een JPEG van hooguit 1280 breed en een miljoen pixels (`NOTE.foto`), als base64 in het veld `foto` van de regel. Het script zet hem in de map
**Amir screenshots** in de Drive van Tom en vult in de Sheet `foto` (de link) en `beeld` (het plaatje in de cel). De map is alleen voor Tom; Claude leest de foto
via de link met de Drive-koppeling. Kent het script het veld `foto` nog niet, dan komt de tekst gewoon aan en zegt het vak de volgende keer dat de foto niet bewaard is.
Past de wachtrij niet in localStorage (zonder verbinding), dan valt de oudste foto eraf en blijft de tekst.

## De laatste 15 seconden erbij (`OPN`)

Alleen voor de designer: het vinkje **Record my last 15 seconds** (onder Settings en in het pauzemenu, `.opnvink`, bewaard op het apparaat; staat
aan tot je hem uitzet). Staat het aan, dan houdt het spel per getekend beeld bij wat er met Amir gebeurt: 24 getallen en woorden (`OPN.velden`: zijn plek in de
wereld, de camera, waar hij op het scherm staat, welk frame, steek, duw, terugslag, toetsen, rekentijd, de twee dichtste vijanden) en een klein beeld
van dichtbij. Tien keer per seconde komt daar het hele scherm bij (`OPN.ruim`), want de reden zit vaak buiten de close-up. Shift+T zet de opname stil. Met de schuif kies je wanneer het was, met het hele scherm en de close-up van dat moment erboven. Bij gewoon T
staat hetzelfde in het vak, maar moet je **Send my last seconds** zelf aanzetten.

Send stuurt twee dingen. De notitie krijgt onder de schermafdruk twaalf keer het hele scherm (samen ruim 2 s) en 90 close-ups rond het gekozen moment (0 ms is het moment), en achter de tekst
`[opname abc123, 3.3 s ervoor]`. Dat plaatje is groter dan een cel van de Sheet aankan, dus kijk via de link in `foto`. Alle cijfers gaan als regel
met soort `opname` naar de tester-log, ingepakt in `extra`. Het tabblad **Opnames** haalt die regels daar met een formule uit (nieuwste bovenaan); aan
het Apps Script verandert niets. Past het niet in een cel (`OPN.max`), dan vallen de beelden af die het verst van het moment liggen.

Uitlezen: zet de cel `data` in een bestand en draai `python3 tools/opname_lees.py cel.txt --terug` (waar hij achteruit ging, in de wereld of op het
scherm), of met `--van -1500 --tot 800` elk beeld rond het moment. Test: `node tools/opname_test.js`.

**Snelheid**: de twee doeken met beelden staan altijd op de videokaart (`opnDoek`), ook als `DOEK_CPU` losse doeken in het werkgeheugen zet, want
anders haalt het spel elk beeld terug van de videokaart. Samen kosten ze zo'n 130 MB. Een potje met de opname aan heeft `opn: 1` in de tester-log, zodat
de fps met en zonder te vergelijken is.

**Op pauze** (1-1-2027): speel je alleen, dan staat het spel stil zolang het vak open is (`notePauze`), ook bij een tester en ook bij gewoon T. Samen
loopt het door, want de host denkt voor iedereen.

De notitie gaat als regel `{soort: 'notitie'}` naar dezelfde Apps Script als de tester-log (`TLOG.url`), die hem op het
tabblad **Notities** van de Sheet "Amir testers log" zet met status `open`. Zonder verbinding wacht hij in localStorage
(`NOTE.rijKey`) en gaat hij mee bij de volgende keer.

In het hoofdmenu staat voor de designer onder Updates en Settings **Open notes: N** (`#btnnotopen`): wat de Sheet open heeft plus wat hier
nog niet verstuurd is. Klik erop en de Sheet opent. Een notitie is dicht zodra je in de kolom `status` een van deze woorden
zet: `done`, `klaar`, `fixed`, `opgelost`, `af`, `x`, `wontfix`. Al het andere (ook `bezig`) telt als open.

Namen om op te grepen: `NOTE`, `noteOpen`, `noteZend`, `noteLeeg`, `noteTelVraag`, `noteTelToon`, `noteFoto`, `noteFotoZet`, `notePlak`. Test: `node tools/notitie_test.js`.

## Het stuk Apps Script

Het script hangt aan de Sheet (Extensies, Apps Script) en staat niet in deze repo. Erbij nodig:

**Bijwerken voor de schermafdrukken** (staat het script er al): vervang alleen `notitieTab` en `notitieRegel`, en zet `notitieFoto` en
`notitieToestemming` erbij. Laat `doGet` en `doPost` staan: in de echte `doGet` zitten ook de regels van de highscores en de Play Points.
Doe daarna stap 3 en 4.

1. Bovenaan in de bestaande `doPost(e)`, als eerste regel binnen de functie:

```js
  try { const n = JSON.parse(e.postData.contents); if (n && n.soort === 'notitie' && n.sleutel === 'amir-tester-2026') return notitieRegel(n); } catch (x) {}
```

2. Onderaan het script dit hele stuk (staat er al een `doGet`, voeg dan de twee `if`-regels daarin toe in plaats van een tweede `doGet`):

```js
// ---- notities van de designer (NOTE in het spel) ----
const NOTITIE_SHEET = '1wruH7GhJrK4Z_Bt88h-S9lwOwes0GjlsdAzN-JTgVMI';
const NOTITIE_TAB = 'Notities';
const NOTITIE_DICHT = ['done', 'klaar', 'fixed', 'opgelost', 'af', 'x', 'wontfix'];
function notitieTab(){
  const ss = SpreadsheetApp.openById(NOTITIE_SHEET);
  let sh = ss.getSheetByName(NOTITIE_TAB);
  if (!sh){
    sh = ss.insertSheet(NOTITIE_TAB);
    sh.appendRow(['aangekomen', 'gemaakt', 'soort', 'tekst', 'level', 'modus', 'plek_x', 'scherm', 'status']);
    sh.setFrozenRows(1);
  }
  if (!sh.getRange(1, 10).getValue()) sh.getRange(1, 10, 1, 2).setValues([['foto', 'beeld']]);
  return sh;
}
function notitieVeilig(v){ v = String(v == null ? '' : v); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function notitieRegel(d){
  const sh = notitieTab();
  sh.appendRow([new Date(), notitieVeilig(d.gespeeld), notitieVeilig(d.type), notitieVeilig(String(d.tekst || '').slice(0, 1000)),
    notitieVeilig(d.level), notitieVeilig(d.modus), d.plek_x === '' || d.plek_x == null ? '' : Number(d.plek_x), notitieVeilig(d.scherm), 'open']);
  const uit = { ok: true, open: notitieOpen() };
  if (d.foto) try { notitieFoto(sh, sh.getLastRow(), d); uit.foto = true; } catch (x) { uit.fotoFout = String(x).slice(0, 200); }   // de tekst staat er dan al
  return notitieAntwoord(uit);
}
// de schermafdruk: het bestand in Drive, de link in kolom 10 en het plaatje in kolom 11
function notitieFoto(sh, rij, d){
  const mappen = DriveApp.getFoldersByName('Amir screenshots'), map = mappen.hasNext() ? mappen.next() : DriveApp.createFolder('Amir screenshots');
  const naam = (String(d.gespeeld || '') + ' ' + String(d.level || '')).replace(/[^\w .-]+/g, '-').trim() + '.jpg';
  const f = map.createFile(Utilities.newBlob(Utilities.base64Decode(d.foto), 'image/jpeg', naam));
  sh.getRange(rij, 10).setValue(f.getUrl());
  try {
    sh.getRange(rij, 11).setValue(SpreadsheetApp.newCellImage().setSourceUrl('data:image/jpeg;base64,' + d.foto).build());
    sh.setRowHeight(rij, 110); sh.setColumnWidth(11, 200);
  } catch (x) {}                                       // zonder plaatje is er nog de link
}
// een keer met de hand uitvoeren in de editor: dan vraagt Google toestemming voor Drive
function notitieToestemming(){ const f = DriveApp.createFile('amir-test.txt', 'test'); f.setTrashed(true); notitieTab(); }
function notitieOpen(){
  const sh = notitieTab(), n = sh.getLastRow() - 1;
  if (n < 1) return 0;
  return sh.getRange(2, 9, n, 1).getValues().filter(r => NOTITIE_DICHT.indexOf(String(r[0]).trim().toLowerCase()) < 0).length;
}
function notitieAntwoord(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet(e){
  const p = (e && e.parameter) || {};
  if (p.sleutel !== 'amir-tester-2026') return notitieAntwoord({ ok: false });
  if (p.actie === 'open') return notitieAntwoord({ ok: true, open: notitieOpen() });
  return notitieAntwoord({ ok: false });
}
```

3. Opslaan, bovenaan de functie `notitieToestemming` kiezen en op **Uitvoeren** drukken, en de toestemming voor Drive geven (een keer, voor de schermafdrukken).

4. Dan **Implementeren, Implementaties beheren**, potloodje bij de bestaande implementatie, **Versie: Nieuwe
   versie**, Implementeren. Zo blijft de URL in `TLOG.url` hetzelfde. Een nieuwe implementatie maken geeft een nieuwe URL,
   en die werkt dan niet in het spel.

Werkt het script nog niet bij, dan blijven de notities in de wachtrij van de browser staan (de teller zegt "unsent")
en gaan ze vanzelf weg zodra het script ze aanneemt.
