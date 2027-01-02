# Settings (het instellingenvenster)

Een venster, `#instel`, voor het hoofdmenu (`#btninstellingen`) en de pauze (`#pzcfgbtn`), met links de mappen en rechts de inhoud (Tom, 2-1-2027).
Zet een nieuwe instelling in de map waar hij hoort, nooit los in de pauze of in een tweede lijst.

| map (`data-inmap`) | wat erin staat |
| --- | --- |
| Sound `geluid` | Volume, Music, Sound effects, alles uit |
| Picture `beeld` | Graphics, Fullscreen, fullscreen bij de start |
| Controls `besturing` | tabs (`data-intab`): Keys (zelf je toetsen kiezen, notities/toetsen.md), Spear, en Touch alleen op een aanraakscherm |
| Game `spel` | taal, speler (wisselen kan niet tijdens een potje), offline |
| Designer: Speed and size `snel` | Game speed, looptempo, Size of the picture, Immortal |
| Designer: Enemies `vijand`, Weapons `wapen` | de afstelschuiven, elk in een la (`.inlade`); grijs als het niet in dit level zit |
| Designer: Co-op `coop` | het vak `#pzds` (notities/multiplayer.md) |
| Designer: Recording `opname` | de laatste 15 seconden (notities/designer-notities.md) |
| Designer: Technical `tech` | Sprites, Resolution, Simple graphics, Crowd los van elkaar |

- `instelOpen(map)` opent, `instelDicht()` sluit, `instelToon()` zet alles goed. Zolang hij open is houdt een keydown in de capture-fase de toetsen bij
  het spel weg; Escape gaat terug naar het menu of de pauze, F10 blijft fullscreen. `resumeGame` sluit hem ook.
- **Designer** is de klasse `alleenDesigner` op knop en `section`. Wordt iemand tester, dan valt het venster terug op Sound.
- Een nieuwe la: een knop `.inlade` met een vak eronder, en de naam in `INSTEL.laden`. Zijn knop `<naam>std` zet hem terug, en de knop All designer
  sliders to default klikt ze allemaal aan (twee keer klikken binnen `INSTEL.zeker` s).
- Nieuwe tekst: Engels, met het Nederlands in `TAAL_NL`. De namen van de schuiven in de laden zijn Nederlands gebleven.

## Snelheid en grootte alleen voor de designer

`spelCfgLees` geeft een speler altijd de standaard (tempo 1, lopen 1, beeld 25). Een oude stand blijft in `amir.spel` staan maar telt niet;
wordt iemand designer (`rolStand`), dan geldt hij weer. `tempoAdvies` maakte het spel in een laag venster wat trager; met het vaste beeld (`BEELDVAST`)
doet hij dat op een laptop niet meer.

## Graphics

Een keuze voor wat eerst drie knoppen waren (`gfxZet`): Automatic wist de eigen keuzes, Sharp is de grote spriteset op volle resolutie, Light is het
Chromebook-profiel (notities/chromebook.md). Oude losse standen blijven gelden tot de speler hier kiest; `gfxNu` zegt waar ze op lijken. De sprites zijn
dan al geladen, dus `gfxKlaar` herlaadt de pagina in het menu meteen, en zegt midden in een potje onderin dat het bij de volgende start ingaat.

Nakijken: `tools/volume_test.js`, `tools/traag_test.js`, `tools/speer_ruimte_test.js`, `tools/fsstart_test.js`, `tools/speer_terug_test.js`, `tools/taal_test.js`.
