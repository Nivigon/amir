# Health in tienden en de Iron Ring (Test 120)

Een proef van Tom (30-12-2026): simpele ringen met een kleine bonus, zonder kommagetallen voor de speler. Een leven leest daarom als **10 health**.

- **Alleen de weergave** (`TIEN`, `tienAan`, `tienTal`): de code rekent overal in hele levens. Een klap van 1 is voor de speler 10, een kalebas geeft 10 terug.
  Met het veld `tienden: true` lopen de hartjes vloeiend leeg (`--vul` in `drawLives`) en staat er een getal naast ("21 / 30"). Wie nog leeft leest nooit 0,
  en een bijna leeg hartje blijft minstens `TIEN.min` gevuld. De blokjes boven Amir en de balken van vijanden zijn gelijk gebleven.
- **De Iron Ring** (`RING.soort.ijzer`, `ringPantser` in `hurtPlayer`): elke klap doet 0,1 leven (1 health) minder, maar nooit minder dan de helft van die klap.
  Hij telt na Kovu. Een val en de beet van de Stoneglow lopen niet via `hurtPlayer`, daar helpt hij niet tegen.
- **Let op de balans**: met 30 health en klappen van 10 overleef je drie klappen in plaats van twee. Kleiner maken helpt niet, want elke korting laat iets over.
- `ringAan: ['ijzer']` geeft de ring bij de start al om (`islotReset`); in de tas ([I]) doe je hem af en weer om.
- **In Survival solo** (Tom, 30-12-2026): de designer ziet in de lobby, blok Shop, het vinkje "Start with the Iron Ring and 30 health (designer)"
  (`pvp.inst.coop.beginRing`, `mpcBeginRing`, nagekeken door `mpStart`). Met elk wapen, ook na opnieuw starten, niet voor de highscores (`DSV.ooit`). De teksten in de winkel
  spreken nog van levens. De log telt per potje hoeveel klappen de ring zachter maakte (`tlogEffect('ijzerRing')`).
- Een kalebas uit de winkel vult nooit boven vol (`kalDeel`); Undo haalt er precies af wat hij gaf.
- Het plaatje `items/buit/ring_ijzer.webp` is een tijdelijke tekening uit code (geen Grok), tot Tom een echt ontwerp kiest.
- Nakijken: `node tools/ring_test.js [uitmap]` (Test 120) en `node tools/ring_survival_test.js [uitmap]`.

Nog te kiezen door Tom: of dit overal komt, en waar je de ring vindt. Pas dan gaan de teksten in de winkel en de tas ook in tienden.
