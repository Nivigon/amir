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
1. Neem de filmpjes op met `tools/vechtgids_clip.js`: een rij in `START` (het lege level), een in `CLIPS`, twee clips samen in `PAREN`, en de clip van het kaartje in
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

## Sticks: de filmpjes (26-12-2026)
Opgenomen, maar nog **niet in het spel**: er is geen rij `stok` in `VECHTGIDS`, dus geen kaartje en geen tab. Ze staan in
`design/vechtgids/sticks/`; het kaartje is `card.webm` (The counter). Alles is de kit van Survival en Co-op, nagemeten in de log.

| film | naam | toetsen | wat er gebeurt |
| --- | --- | --- | --- |
| `two_strikes` | Two strikes | F, F | twee keer een half leven; daarna gaat hij in dekking, een derde slag ketst af |
| `block` | Block | C vasthouden | zijn klap kaatst af, alleen van voren, hooguit 3 s |
| `counter` | The counter | C, dan F | een heel leven en 2 s STUNNED, alleen na een gevangen klap |
| `low_strike` | Low strike | ↓ + F | naast elkaar: van ver een heel leven, van dichtbij een half |
| `ground_slam` | Ground slam | in de lucht ↓ + F | de eerste twee van drie bandieten geraakt |
| `rhythm` | The rhythm | F, F, C, F, dan F, F | een gewone bandiet (3 levens) dood, Amir niet geraakt |
| `bolt` | Block a bolt | C vasthouden | de pijl kaatst af (een dolk ook) |
| `shield` | Beat a shield | C, dan F | zijn sprong geblokt, de counter haalt een stuk schild weg (geen stun) |
| `hyena` | Low strike on a hyena | ↓ + F | in een klap dood |
| `wide_quake` | Wide quake | in de lucht ↓ + F | onder elkaar: twee van de vijf geraakt, of alle vijf |
| `shockwave` | Shockwave | in de lucht ↓ + F | onder elkaar: dezelfde klap, veel verder terug |
| `lion_claw` | Lion Claw sticks | F, F, C, F | naast elkaar: na een ronde nog 1 leven, of dood |
| `gold_king` | Gold King sticks | C, dan F | naast elkaar: een stuk van het schild, of het hele schild |

Bewust weggelaten: heavier en Hardwood sticks (alleen aan de levensbalk te zien), Ardhi's Grip (een kleine kans), Silver Pride en Kovu
(geen aanval), de stokexecutie (zit niet in Co-op), en een bandiet van een galerij slaan (vraagt een andere plek).

Wat dit leerde voor het volgende wapen:
- **De winkel nabootsen.** Buiten Multiplayer geeft `mpKoop()` niets, en dan is de Ground slam op volle sterkte. `START.sticks` geeft een lege winkel
  (`KOOP`), en `koop` in een clip zet er een upgrade in. De winkelstok moet je eerst laden (`stokSkinLaad`), anders houdt hij de gewone stok vast.
- **Een blok vraagt een kwetsbare Amir** (`kwets`): is hij onaantastbaar, dan vangt het blok niets.
- **Reageren in plaats van tellen**: met `dan` wacht een toets op wat de vijand doet (`als`), dus het blok valt altijd op tijd.
- **Een vijand die niet in het level staat** (de hyena) laadt zijn beelden niet, en dan tekent het spel niemand: `START` zet hem erbij.
- De regels met een ! in de log zijn het bewijs: levens, schild, blok en stun, met het beeld waarop het gebeurt.
