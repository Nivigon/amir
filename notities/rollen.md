# Rollen om een vondst (LROL)

Status (27-12-2026): ingebouwd, sinds 27-12-2026 ook voor het Hunter's Pack en het Caravan Pack. Kop in de HTML: `// ---- rollen om een vondst`, net voor de amuletquest. Zoals in WoW: een zeldzame
vondst in Co-op is van het team. Proef: `node tools/mptest.js --tassen --spelers 2`.

## Waarom en waarover

Om een **amulet** (`notities/amulet.md`) en om **Veteran's Axe**, waar Duka Kovu van maakt (`notities/stokken.md`), en sinds 27-12-2026
om het groene **Hunter's Pack** en het blauwe **Caravan Pack** (Tom; `rol` in `TASDROP`), uit alle drie hun bronnen: van de grond, uit de baaskist en uit de kar van The Heist.
Alleen met twee of meer spelers (`lrolAan`); alleen pak je het gewoon.

## Zo werkt het

1. Iemand drukt E bij het amulet op de grond (`d.rol`). Uit de kar (`tasKarTrek`) en uit de baaskist (`buitRolStart`, sinds 31-12-2026) begint de rol
   vanzelf als de kist opengaat, om alles waar het team om rolt; ook als er maar een mag rollen. Dan begint
   het aftellen: `LROL.t` (45 s). Het ding is van de grond of uit de kist (het vak zegt "Rolling"), de rol houdt het vast.
2. Iedereen ziet rechts het venster `#lrolui`, boven alles, ook boven de winkel. **Roll** en **Pass** alleen met de muis (Tom: de
   toetsen zijn al ergens aan gebonden). Het spel loopt door. Niets kiezen is Pass.
3. Wie er al een heeft mag niet rollen, tenzij iedereen die het kan dragen er al een heeft (`lrolWie`). Een amulet: elk amulet telt,
   welke soort ook. De bijl: wie hem of Kovu heeft, en alleen de stokken rollen.
   Brother's Blade (`{ speer: 1 }`, uit de kist van N'dondo, waar Duka Golden Opportunity van maakt): alleen wie met de speer speelt en het zwaard of die speer nog niet heeft; een tweede kan niet.
   Een stuk van de bladzijde van Rainibe (`{ stuk: 'reinier' }`, `KBS`, `notities/kill-book.md`): wie alle zeven heeft of geen testernaam heeft rolt nooit. Een gast meldt zijn aantal in `tasHeb` (`st`).
   Een tas: wie hem of een grotere tas heeft (`tasHoogste`) rolt nooit en kan hem ook niet oprapen, want aan een tweede heb je niets.
   Wie niet mag rollen ziet het venster ook, met een grijze Roll en de reden (`tasRolNee`: "You already have a better bag." of "You already have this bag.").
4. Heeft iedereen gekozen of is de tijd om, dan gooit de host voor wie rolt 1 tot 100, altijd verschillend (gelijkspel bestaat dus
   niet). Een gewone worp, geen kans, dus geen knikkerzak. De hoogste wint; de uitslag blijft `LROL.uitslag` s staan.
5. De winnaar krijgt het meteen. Is zijn tas vol, dan ligt een amulet bij zijn voeten, alleen voor hem (`d.voor`, `wardKrijg`).
6. Past iedereen, dan ligt het weer op de grond zonder `rol`: wie wil pakt het, ook wie er al een had.

Kan er maar een rollen en was hij het die lootte (of komt het uit de kar), dan krijgt hij het meteen, zonder venster. Wat een speler zelf neerlegt met
Drop heeft geen `rol`: zo geef je iets weg.

## Over de lijn

De host beslist. `lrolS` (start: het ding, wie mag, wie er een heeft), `lrolK` (de keuze van een gast), `lrolG` (wie koos wat), `lrolU`
(de winnaar en de worpen). Wat een gast al heeft meldt hij met `tasHeb` (`w` en `b`, `tasHebStap`; de host bewaart `C.lrolHeb`). De
klok is een `setInterval`, geen beeldlus, zodat het doorloopt als de host zijn tabblad niet ziet. Wie weggaat telt als Pass.

Iets nieuws laten rollen: een vorm in `w` erbij (nu `{ ward }`, `{ tas }`, `{ speer }`, `{ stuk }` en `{ bijl }`), `lrolHeeft` (met `lrolSoort` en `lrolHeb`), wat de winnaar krijgt in `lrolUit`, en
hoe het op de grond ligt (`losTasNiet`, `losTasKrijg`, `drawLosTassen`).
