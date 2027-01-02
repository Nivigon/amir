# Bijgesneden sprites (SNIJ)

Een browser pakt een plaatje uit tot breedte x hoogte x 4 bytes, ook waar niets op staat. Van de frames van Amir met de speer was
maar 7 tot 25% gevuld. Daarom laadt het spel van zulke sprites een versie zonder de lege rand en tekent het die op dezelfde plek.
Even scherp: er gaat alleen weg wat helemaal doorzichtig is.

## Hoe het werkt

- `tools/gen-snij.py` maakt `snij/<zelfde pad>.x_y_B_H.png` en `snij/maten.js` (per plaatje `x y b h B H`: de plek van de snede en de volle
  maat). `gen-offline-manifest.py` draait hem vanzelf; ongewijzigde plaatjes slaat hij over (`snij/bron.json`: de hash van de bron).
- `SNIJ` staat bovenaan `index.html`, voor alle andere haken op plaatjes. Een los plaatje (`new Image()`) krijgt het gesneden
  bestand; `src`, `currentSrc`, `naturalWidth` en `width` geven nog steeds het volle plaatje, en `drawImage`, `createPattern`,
  `texImage2D` en `createImageBitmap` zetten hem op zijn plek. Tekencode hoeft er dus niets van te weten.
- Een `<img>` in de pagina (`createElement('img')`, innerHTML) houdt het volle bestand, want dat tekent de browser zelf.
- De plek staat in de bestandsnaam: een `maten.js` uit een oude cache vraagt dan een bestand dat niet meer bestaat en valt terug op het
  volle plaatje, in plaats van de sprite scheef te tekenen.
- Ontbreekt `snij/maten.js`, een gesneden bestand, of klopt zijn maat niet: dan laadt hij het volle plaatje (`SNIJ.terug` telt dat).
- Een `fetch` die alvast laadt (`WAPV`) gaat door `snijPad`, anders haalt hij het bestand dat het spel niet gebruikt.
- `mkZonen` loopt alleen de snede na.
- Vergelijken: `?snij=0` achter het adres geeft de volle plaatjes.

## Wat gesneden wordt

Alleen png's van `karakters/`, `enemies/`, de speerworp en `klein/`, als er hooguit 75% overblijft en elke byte erbij op schijf minstens 6 bytes
geheugen scheelt (`DEEL`, `LOONT`). Een klein plaatje dat hetzelfde bestand is als het grote (de stokken) deelt zijn snede. Het decor
(webp) doet niet mee: dat is grotendeels gevuld. De snede ligt op veelvouden van 16, zodat de browser bij verkleinen dezelfde tussenstappen neemt.

## Nakijken

- `python3 tools/gen-snij.py --check`: elk beeld terug op zijn volle maat is pixel voor pixel gelijk aan de bron.
- `node tools/snij_test.js`: een steekproef op allerlei maten, gedraaid, als masker en als patroon, en de terugval.
- `node tools/snij_beeld_test.js --kaart ishmul --wapen speer`: hele schermen uit een potje, gesneden tegen vol. Op de helft of kleiner
  kan een rand een fractie van een pixel schelen: de browser rekt een oneven plaatje zelf iets op, en de snede niet.

## Let op bij live zetten

Wie alles voor offline gedownload had, raakt bij de eerste keer online de volle plaatjes kwijt (ze staan niet meer in de lijst) en moet
de download opnieuw doen: ongeveer 550 MB voor de grote set.

`snij/` (575 MB, 18.000 bestanden) staat bewust niet in de repo. Bij Cloudflare maakt de bouwstap hem met
`python3 tools/gen-offline-manifest.py` (ongeveer 3,5 minuut vanaf nul, Pillow nodig). Zonder `snij/` laadt het spel vanzelf de volle plaatjes.
