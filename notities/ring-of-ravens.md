# Ring of Ravens

Een nieuw item (Tom, 29-12-2026): een ring die een raaf op Amirs schouder zet. **Stand:** alleen het beeld, bij de vuurspuwer, in het
testlevel **Mwenge 14: Ring of Ravens** (`VUUR_14`) en met de sandboxknop **Raven** (`#sbraaf`, `sbRaaf`). De ring doet nog niets.

Nog te bouwen: twee ringslots in de UI (je draagt er hooguit twee), de drop van Joyembe, en waar hij verder valt: Co-op Survival en
alles behalve de tutorial en The Back Streets. Wat de ring doet is nog niet afgesproken. Speer en stokken hebben nog geen raaf.

## In de code (`SRAAF`)

- Aan: `ringen: ['raaf']` in een level met `vuur` (`sraafAan`), geladen in `stokLaadLevel` (`sraafLaad`).
- `design/raaf/schouder.webp` is het vel (twee beeldpunten per spelpunt), `design/raaf/schouder.json` zegt waar elk plaatje staat (`vak`:
  x, y, breed, hoog, en het punt tussen zijn poten) en per set en beeld van `VA` waar hij zit (`sets`): `[x, y, kijkhoek, draaiing,
  vleugelbeeld, laag, hoofd]`. x en y op het doek van `VA`. Vleugelbeeld 0: dicht, een min: gespiegeld. Laag 0: voor Amir, 1: achter hem,
  2: achter zijn fakkel. `hoofd`: een ovaal van Amir die voor de raaf blijft. Staat hij in een beeld verkeerd, pas dan dat getal aan.
- `sraafVleugel`: in de lucht slaat hij met zijn vleugels, na de landing gaan ze dicht. In de draai van `slag2`, in `stoot`, `rol` en
  `neer` staan de vleugels vast in de json.
- `sraafStap`: een veer laat zijn lijf achter zijn poten aan komen; de poten blijven staan. Breekt de rol af, dan vliegt hij terug.
- `sraafTeken(w, h, laag)`: laag 0 komt na `persLicht`, anders loopt de lichtrand van Amirs hoofd over de raaf.
- Met de raaf staan de balkjes `SRAAF.balk` Amir hoger, zodat zijn vleugels vrij zijn.

## Keuzes

- In de rol kan hij niet blijven zitten: hij vliegt op, fladdert boven Amir mee en landt weer.
- Gaat Amir dood, dan blijft de raaf op hem zitten. Wegvliegen kan ook.
- Mwenge 14 is een kopie van `KLEI_1` (een straat, vijf bandieten, twee hyena's, een makkelijke schildbandiet), met de basiskit van Mwenge 13.
- Bekend: halverwege de draai is hij heel even weg achter Amirs hoofd, en op het lijk van Amir blijft hij stil zitten.

## Bronnen en nakijken

Draai via de rug 5a757ba1-3305-4dc8-b29c-bf7ff2c6e952, draai via voren f690b7ec-cb6d-4074-9c48-a03404446f8d, fladderen
2941d308-5d32-4889-b851-c7d2a7f430ea, in `design/raaf/bron/`. De plekken zijn eerst in de Animeer tool Amir vuurspuwer gezet
(https://claude.ai/artifact/KK7c8ZAgN7xXazsfGMxXjk) en daarna op de spelbeelden overgezet; de bouwscripts staan in de projectbestanden
(`ring-of-ravens/bouw/`). Kijk een nieuwe plek altijd vier keer vergroot na: de poten horen op de schouderband te staan.

`node tools/raafschouder_test.js [map]`, en per beweging `node tools/vuuramir/kijk.js <map> [actie ...] --level=14`.
