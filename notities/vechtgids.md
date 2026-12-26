# De gids How to fight (`VECHTGIDS`)

Gebouwd op 26-12-2026. Per wapen de aanvallen, elk met een filmpje uit het echte spel, de toetsen, wat het kost en een of twee
zinnen uitleg. Niet verwarren met `GIDS`, dat is de gids-figuur uit de tutorial.

## In het spel
- **Het kaartje** (`#vgkaart`, `vgKaart`): onder de wapenkeuze in de lobby, solo en samen, in Survival en in de Co-op episode. Het speelt
  `design/vechtgids/<wapen>/card.webm` (0,1 MB) en staat stil zodra de gids open is of de lobby dicht. Op een laag scherm wordt het
  smaller, en onder 640 px is het alleen de tekst. Een wapen zonder rij in `VECHTGIDS` heeft geen kaartje en houdt zijn regel uitleg.
- **De gids** (`#vechtgids`, `vgOpen`, `vgKies`, `vgDicht`): links de aanvallen (Basics, Tricks, Upgrades), rechts het filmpje, eronder
  de uitleg. Pijl omhoog en omlaag, Esc of ernaast klikken sluit. De start van het potje sluit hem ook (`mpBroekStart`). Een tab per
  wapen in `VECHTGIDS`.
- **Laden**: een filmpje komt pas binnen als je het kiest, en het volgende in de lijst vast vooruit. De twaalf van Torch zijn samen 8 MB.
- **Taal**: de namen van de aanvallen blijven Engels, de rest staat in `VECHTGIDS` als `[Engels, Nederlands]`.

## Een wapen erbij
1. Neem de filmpjes op met `tools/vechtgids_clip.js`: een rij in `START` (het lege level), een in `CLIPS` en de clip van het kaartje in
   `KAART`. De uitleg staat bovenin het script. Eerst `--proef`, dan scherp.
2. Een rij in `VECHTGIDS`: de sleutel is `speer`, `stok` of `vuur` (`vgWapen`), `map` is de map met de filmpjes.
3. `python3 tools/gen-offline-manifest.py` en `node tools/vechtgids_test.js`.

## Wat de filmpjes van Torch leerden
- **Klopt het nog?** De getallen in de teksten staan los van de code (2,5 s, 8 s, 20%). Verandert de kit, kijk dan de tekst en het filmpje na.
- **Halve snelheid** rond de treffer: op vol tempo zie je niet wat er gebeurt. Niet het hele filmpje, alleen het moment zelf.
- **Een verschil moet je zien.** Rennen de bandieten in een dichte rij, dan pakt de gewone schouderstoot ze ook allemaal en lijkt Strong
  shoulders niets te doen. In de clips staat er een gat achter de voorste (`gat`). Momentum staat naast zichzelf zonder Momentum.
- **Vaste camera** en een lege plek (in Mwenge 13 op -2300): de gewone camera schuift Amir uit de uitsnede.
- Een bandiet met 3 levens is na een combo soms al dood; in Burning slam en Momentum heeft hij er 5 (`hp`).
