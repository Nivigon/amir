# De gids How to fight (`VECHTGIDS`)

Gebouwd op 26-12-2026. Per wapen de aanvallen, elk met een filmpje uit het echte spel, de toetsen, wat het kost en een of twee
zinnen uitleg. Niet verwarren met `GIDS`, dat is de gids-figuur uit de tutorial.

## De drie stammen (`STAMMEN`)
Besluit van Tom (26-12-2026): in de lobby kies je een naam, met het wapen er klein onder: **Mkuki** (Spear), **Bhubesi** (Induku sticks)
en **Mwenge** (Torch). Mkuki is speer en mwenge fakkel in het Swahili, ibhubesi is leeuw en induku vechtstok in het Zulu. "Induku" staat
alleen waar je hem kiest; in de uitleg en de winkel heten ze gewoon sticks. War staff viel af (dat is een lange stok), en lion tribe
ook (dan zie je niet welk wapen je kiest).
- **De popup** (`#stampop`, `stamPop`): met de muis op een knop, of met Tab, speelt naast je Amir het filmpje van die stam, met de titel
  en een zin. Hij kiest niets en vangt geen muis. De naam staat ook op de kaartjes van je teamgenoten en op de tab in de gids.

## In het spel
- **Het kaartje** (`#vgkaart`, `vgKaart`): onder de wapenkeuze in de lobby, solo en samen, in Survival en in de Co-op episode. Het speelt
  `design/vechtgids/<wapen>/card.webm` (0,1 MB) en staat stil zodra de gids open is of de lobby dicht. Op een laag scherm wordt het
  smaller, en onder 640 px is het alleen de tekst. Een stam zonder rij in `VECHTGIDS` (nu Mkuki en Bhubesi) heeft het filmpje wel, met
  zijn naam erin, maar het opent niets; onder 680 px hoog valt het weg.
- **De gids** (`#vechtgids`, `vgOpen`, `vgKies`, `vgDicht`): links de aanvallen (Basics, Tricks, Upgrades), rechts het filmpje, eronder
  de uitleg. Pijl omhoog en omlaag, Esc of ernaast klikken sluit. De start van het potje sluit hem ook (`mpBroekStart`). Een tab per
  wapen in `VECHTGIDS`.
- **Laden**: een filmpje komt pas binnen als je het kiest, en het volgende in de lijst vast vooruit. De twaalf van Torch zijn samen 8 MB.
- **Taal**: de namen van de aanvallen blijven Engels, de rest staat in `VECHTGIDS` als `[Engels, Nederlands]`.

## Een wapen erbij
1. Neem de filmpjes op met `tools/vechtgids_clip.js`: een rij in `START` (het lege level), een in `CLIPS` en de clip van het kaartje in
   `KAART`. De uitleg staat bovenin het script. Eerst `--proef`, dan scherp.
2. Een rij in `VECHTGIDS`: de sleutel is `speer`, `stok` of `vuur` (`vgWapen`), de map staat in `STAMMEN`. Haal
   zijn clip dan ook uit `ALLEENKAART` als hij een eigen aanval in de gids wordt, en kijk of het kaartje past op 1280x640.
3. `python3 tools/gen-offline-manifest.py` en `node tools/vechtgids_test.js`.

## Wat de filmpjes van Torch leerden
- **Klopt het nog?** De getallen in de teksten staan los van de code (2,5 s, 8 s, 20%). Verandert de kit, kijk dan de tekst en het filmpje na.
- **Halve snelheid** rond de treffer: op vol tempo zie je niet wat er gebeurt. Niet het hele filmpje, alleen het moment zelf.
- **Een verschil moet je zien.** Rennen de bandieten in een dichte rij, dan pakt de gewone schouderstoot ze ook allemaal en lijkt Strong
  shoulders niets te doen. In de clips staat er een gat achter de voorste (`gat`). Momentum staat naast zichzelf zonder Momentum.
- **Vaste camera** en een lege plek (in Mwenge 13 op -2300): de gewone camera schuift Amir uit de uitsnede.
- Een bandiet met 3 levens is na een combo soms al dood; in Burning slam en Momentum heeft hij er 5 (`hp`).

`torch/drink.webm` (de slok uit de kalebas, clip `drink`) is opgenomen maar staat nog niet in `VECHTGIDS`: Tom beoordeelt eerst de nieuwe teksten. In het filmpje
zie je de vuurpunten leeg raken en terugkomen. De 5 slokken van Survival staan er niet in, dus dat moet de tekst zeggen.

## De nieuwe indeling (afgesproken met Tom op 27-12-2026, nog niet gebouwd)
- **Core kit**: een filmpje met de kern van de kit, het logo, de slogan, een stukje tekst en vijf abilities: Fire leap, Fire breath (Small en Big fire),
  Shoulder slam, Tap and slam en Drink. **Verdieping** (een knop): Fire roll, Fire lane, Burning slam, Slam into fire, Burn projectiles, Break a shield.
  De upgrades met hun filmpje gaan naar de winkel. Er valt niets af.
- Klik op een ability: zijn eigen filmpje speelt in het grote scherm. Terug naar het hele filmpje met de knop Hele core kit linksboven in beeld, of nog een klik op dezelfde kaart.
- Slogan: "Breathe. Burn. Break." (Adem. Brand. Breek.). Schrijf "brandstof", niet "vuurpunten", en "Shoulder slam", nooit "stoot".
- **Een filmpje eindigt met alle vijanden dood** (Tom). De oudere filmpjes doen dat nog niet allemaal.
- `torch/kern.webm` (clip `kern`): Fire leap op drie, Small fire op een vierde achter hem, Shoulder slam terug het vuur in, tik en klap, een rol door het
  vuur en een slok. `torch/lane.webm` (clip `lane`): twee keer Fire leap legt een aaneengesloten laan, en een rol gaat er helemaal doorheen (`VS.doorrol`: gaten tot
  0,6 Amir tellen als een laan, hooguit 4,8 Amir ver).
- Geregisseerd in die twee: de bandieten komen trager uit het vuur dan in het spel (`rem`) en hebben iets minder leven (`hp`), zodat ze op tijd vallen.
- Vanaf het begin van de sprong duurt het ongeveer 85 beelden (1/60 s) voor Amir weer iets kan, en voor een Small fire houdt hij F 45 beelden vast.
