# Savannegebouwen: het wachthuis en de graanschuren

Nieuwe gebouwen voor het savannedorp, naast de hutten en putten (`design/savanne/hutten/`, `putten/`) en het huis van
het dorpshoofd. Voorlopig **decor** (`placeOnly` in `PROPS`): je kunt ze neerzetten (sandbox, rij Savannedorp), maar de
looplagen zitten nog niet in de code. In geen enkel level (17-12-2026): Tom twijfelt nog waar ze komen.
Het overzicht van alle savannegebouwen en hulpmiddelen op schaal staat in de Amir stijlsheet (claude.ai, https://claude.ai/artifact/DqXGbFeGTZjMqXj9FG2ko5), groep "Savanne bouwset".

Bakken: `python3 tools/wachthuis_bak.py` (uit de opnames in `bron/`), daarna `gen-offline-manifest.py`.

## Het wachthuis (`wachthuis`, `wachthuis_compleet`)

`design/savanne/wachthuis/`. Een Sahel-gebouw van leem in twee trappen, recht van voren, met balkkoppen, een rieten
dakje links tegen de bovenbouw en een rieten zonnedak op vier palen bovenop. Grok
`c6cd6401-a343-481d-adb0-e82d222165a4` (een edit van `fb3977d1-064c-4d42-814c-ad06419a0c50`, die weer van
`ba9408e9-a833-4f58-864f-3aa3ef80fa9f`): de ladders eraf, het dakje erbij en op de hoogte van de bovenste dwarslat van
de deur. In `bron/` staat de opname uit de browser (op ware grootte, jpeg); het origineel van Grok kan Tom ernaast zetten.

- **Maat**: 140 px per Amir, 5,56 Amir hoog, 6,7 breed (`wachthuis.png`); de deur 1,25 Amir (opening 1,28, latei tot 1,38),
  net als de deur van Ishmul (1,32). Op spelgrootte wordt de plaat ongeveer 2 keer vergroot: een scherpere bron is welkom.
- **Twee ingrepen als tekenaar** (in het script): de palen van het zonnedak langer (bron-rij 80-190 naar 173 px), zodat er
  1,74 Amir vrij is boven de top; en twee stroken muur uit de bovenbouw (rij 259-271 en 295-303), zodat de sprong van het
  dakje naar de top 0,69 is.
- **Looplagen** (in Amir boven de grond, voor als ze erin komen): terras 1,97 (links maar ~1 Amir vrij), rieten dakje 2,67,
  top 3,36 (4,1 breed). Ze liggen boven elkaar, dus het moeten dunne vloeren zijn (zoals de plank van een opblok).
- **`wachthuis_compleet.png`**: met op de linkermuur de strakke luifel van Ishmul in het rood (`luifel_rood.png`, 0,9 Amir
  lang, bij de muur 1,35, laag eind 1,27, de paal tegen de muur onder de dakrand) en ervoor het laagste opstapje in leem
  (`opstap_leem.png`, 0,6). Route: opstap 0,6, luifel 1,27 (die veert), terras 2,0, dakje 2,7, top 3,4.
- De luifel en het opstapje staan ook los in de map, op de maat van hun bron.

## De graanschuren

`design/savanne/graanschuur/`. Ronde lemen trommel met een puntig rieten dak, een luikje en een ladder. Grok
`e3024fc7-81de-43cd-b7b7-7bc2b55ef440` (drie naast elkaar) en `3b922c37-cc0a-4db3-b153-59d300671884` (op een houten
dek, een edit van `0702dcda-6f9e-4b99-9471-53fe3d8f5171`: "seen almost exactly from the front, like a stage seen from the
audience" maakte het dek een strak zijaanzicht).

| prop | hoogte | wat |
| --- | --- | --- |
| `graanschuur_slank` | 3,3 | op vijf palen |
| `graanschuur_breed` | 3,0 | lager, de palen met steen aan de voet |
| `graanschuur_steen` | 3,2 | op een stenen ring met palen |
| `graanschuur_dek` | 3,3 | op een dek van 7 Amir breed, het dek op 0,65 (een sprong), aan elke kant 2,4 vrij |

## Waar in The Raid (mockups, niet gebouwd)

Achter de wal links van de put: het terras (2,0) sluit aan op het loopvlak van de wal (1,9), een hoge post bij de poort.
Het dorp links daarvan moet dan 2800 naar links. Of op het plein links van de tempel (2550 opschuiven). Zie de
projectnotitie `claude/dorp_toren_graanschuur.md`.
