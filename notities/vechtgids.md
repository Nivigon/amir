# De gids How to fight (`VECHTGIDS`)

Gebouwd op 26-12-2026, op 27-12-2026 opnieuw ingedeeld. Per stam een **core kit** (een filmpje met de kern van de kit, het logo, een slogan, wat lore en
vijf abilities) en een **verdieping** (zes filmpjes). De filmpjes van de upgrades horen in de winkel, maar staan daar nog uit. Niet verwarren met `GIDS`, dat is de gids-figuur uit de tutorial.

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
- **De core kit** (`vgCore`, `vgKies`): het grote scherm speelt `kern`; de namen in beeld en de kaart die oplicht komen uit `kern.namen` (vanaf welke seconde).
  Klik op een ability en zijn eigen filmpje speelt; heeft hij er twee (Fire breath: Small fire en Big fire), dan achter elkaar. Terug met de knop
  Full core kit linksboven in beeld, of nog een klik op dezelfde kaart. `vg.nr` is -1 bij het hele filmpje.
- **De verdieping** (`vgDiep`, `vgGroot`): zes kaarten. Het filmpje speelt in de kaart onder de muis, de rest toont een plaatje (`<clip>.webp`, `FOTO` in het opnamescript); een klik maakt hem groot.
- **Toetsen**: de pijlen kiezen de volgende, Esc of ernaast klikken sluit. De start van het potje sluit hem ook (`mpBroekStart`). Een tab met logo per stam in `VECHTGIDS`.
- **Maat**: alles schaalt met `--u`, een pixel van het ontwerp (1180 bij 700), dus het past op elk laptopscherm.
- **Brandstof** staat als rode blokjes achter de toetsen (`vuur`, `vgToetsen`). Slaan is gratis en heeft dus geen blokjes.
- **De winkel** (`WKK_FILM`, `wkkTip`), **staat uit** (Tom, 27-12-2026, voorlopig; `WKK_FILM.aan` op `true` zet het weer aan): Strong shoulders, Both shoulders (twee keer het filmpje van Shoulder slam boven elkaar) en Momentum. Het kaartje links van de
  upgrade speelt het filmpje onder de muis, en blijft staan zolang de upgrade gekozen is.
- **Laden**: er speelt altijd een filmpje tegelijk (in de winkel hooguit twee), en het komt pas binnen als je het kiest.
- **Taal**: de namen van de aanvallen blijven Engels, de rest staat in `VECHTGIDS` als `[Engels, Nederlands]`. Schrijf "brandstof" (fuel), niet "vuurpunten", en
  "Shoulder slam", nooit "stoot".

## Een wapen erbij
1. Neem de filmpjes op met `tools/vechtgids_clip.js`: een rij in `START` (het lege level), een in `CLIPS` en de clip van het kaartje in
   `KAART`. De uitleg staat bovenin het script. Eerst `--proef`, dan scherp.
2. Een rij in `VECHTGIDS` (`onder`, `slogan`, `lore`, `tekst`, `kern`, `core`, `diep`) en zijn logo in `STAMMEN` (`design/tribes/<logo>/logo.png`): de sleutel is `speer`, `stok` of `vuur` (`vgWapen`), de map staat in `STAMMEN`. Haal
   zijn clip dan ook uit `ALLEENKAART` als hij een eigen aanval in de gids wordt, en kijk of het kaartje past op 1280x640.
3. `python3 tools/gen-offline-manifest.py` en `node tools/vechtgids_test.js`.

## Wat de filmpjes van Torch leerden
- **Klopt het nog?** De getallen in de teksten staan los van de code (2,5 s, 8 s, 20%). Verandert de kit, kijk dan de tekst en het filmpje na.
- **Halve snelheid** rond de treffer: op vol tempo zie je niet wat er gebeurt. Niet het hele filmpje, alleen het moment zelf.
- **Een verschil moet je zien.** Rennen de bandieten in een dichte rij, dan pakt de gewone schouderstoot ze ook allemaal en lijkt Strong
  shoulders niets te doen. In de clips staat er een gat achter de voorste (`gat`). Momentum staat naast zichzelf zonder Momentum.
- **Vaste camera** en een lege plek (in Mwenge 13 op -2300): de gewone camera schuift Amir uit de uitsnede.
- Een bandiet met 3 levens is na een combo soms al dood; in Burning slam en Momentum heeft hij er 5 (`hp`).

- **Een filmpje eindigt met alle vijanden dood** (Tom, 27-12-2026). Daarvoor hebben ze soms minder leven (`hp`) en komen ze trager uit het vuur (`rem`).
- **Geregisseerd** in `kern`: Fire leap op drie, Small fire op een vierde achter hem, Shoulder slam terug het vuur in, tik en klap, een rol en een slok op halve snelheid.
  De vlammetjes van de rol doven voor de slok (`doof`), anders zie je de kalebas niet. In het spel blijven ze.
- `lane`: twee keer Fire leap legt een aaneengesloten laan en een rol gaat er helemaal doorheen (`VS.doorrol`: gaten tot 0,6 Amir tellen als een laan, hooguit 4,8 Amir ver).
- `bolt` (Burn projectiles): Fire leap verbrandt de eerste pijl, na een slok raakt Big fire de tweede pijl en de schutter tegelijk. De schutter staat stil (`plek`) en wacht
  met herladen (`wacht`), want hij blijft uit zichzelf buiten bereik (Big fire reikt 3,5 Amir, Small fire 2,5).
- Vanaf het begin van Fire leap duurt het ongeveer 85 beelden (1/60 s) voor Amir weer iets kan; voor een Small fire houdt hij F 45 beelden vast, voor een Big fire 80.
- **Let op de namen in de code**: `vgSpeel` is het geluid van de vuurspuwer, niet van de gids (die heeft `vgDraai`). Een tweede functie met dezelfde naam laat het spel bevriezen bij een rake klap.
