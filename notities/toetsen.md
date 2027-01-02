# Eigen toetsen (`TOETS`)

Op verzoek van Tom (2-1-2027): de speler kiest zelf zijn toetsen in Settings, Controls, Keys. Bewaard op het apparaat (`amir.toetsen`, alleen wat
afwijkt van de standaard). Elke actie heeft een tot drie toetsen (`TOETS.max`).

## Hoe het werkt

- **De code blijft de vaste toets lezen.** `toetsVertaal` staat als allereerste luisteraar (capture) en geeft een `keydown` van een zelf gekozen toets
  de `key` en `code` van de vaste toets van die actie (`vast` in `TOETS.acties`). Schrijf nieuwe code dus gewoon met `e.key === 'e'` of `keys['ArrowLeft']`.
- Zonder eigen keuze (`toetsEigen` is false) doet de laag niets.
- Een standaardtoets die nergens meer op zit wordt `Unidentified`: het spel doet er niets mee.
- **Loslaten hoort bij indrukken** (`toetsNeer`, per `e.code`), ook als er intussen een scherm openging. Zitten er twee eigen toetsen van een actie
  ingedrukt, dan laat pas de laatste hem los.
- **In een scherm** (`toetsInScherm`) houden pijltjes, spatie en cijfers hun gewone betekenis, want daar kies je mee; R blijft Ready in de winkel. Een
  nieuw scherm dat zelf toetsen leest zet je erbij in die functie.
- Niet vertaald: alles met Ctrl, Alt of Cmd, tekstvakken, de Maker, en events die niet van de speler komen (`isTrusted`: de aanraakknoppen, tests).
- Niet te kiezen: `TOETS_NIET` (Escape, Enter, Tab, Ctrl, Alt, F1 tot F12 en zo). Ctrl niet, want met Ctrl+W sluit de browser het tabblad.

## Het scherm

Een klik op een toets zet `toetsLuister`; de volgende toets gaat naar `toetsGekozen`. Is hij bezet, dan wisselen de twee acties. Met + een toets erbij
pakken kan alleen als de andere actie er nog een overhoudt. Backspace haalt er een weg, nooit de laatste. Write a note staat er alleen voor wie notities mag schrijven.

## Toetsen in beeld

- Een toetsblokje of een letter op het canvas: **`tk('E')`**, `tk('S+F')`, en `tkTeken('E', x, y)` in een vakje. Zet nooit een kale letter neer.
- Een zin noemt de standaardtoets. `tz` en de `MutationObserver` van `TAAL` (die ook loopt zodra er eigen toetsen zijn) halen hem door `toetsTekst`: `[V]`,
  losse hoofdletters als F en E, Shift, "press down", "press 1". I, A, T, D, S en W alleen na press, hold, tap of tussen haken, want het zijn ook woorden.
- `[V]` in tekst die in stukjes wordt geknipt blijft in `tz` staan; `MENTOR_TOETS` (bijgewerkt door `mentorToetsen`) zet de goede toets in het blokje.
- Een ingevulde toets krijgt een onzichtbaar teken ervoor (`TOETS_KLAAR`), zodat een zin die twee keer langskomt niet nog eens verandert.
- Gesproken tekst en plaatjes veranderen niet mee.

**Een actie met een nieuwe toets erbij:** een regel in `TOETS.acties`, de naam in `TAAL_NL`, en de letter in `toetsTekst`.

Nakijken: `node tools/toetsen_test.js` (echte toetsaanslagen, in Settings en in een straat), en in Co-op `node tools/mptest.js --eigentoetsen --spelers 2 --soorten slang`.
