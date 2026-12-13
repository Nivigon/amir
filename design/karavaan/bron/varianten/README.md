# Kar-varianten (voorstel, 13-12-2026)

Zes ladingen op hetzelfde onderstel als `design/karavaan/kar.png` (Grok be79e5a0-4d81-4ddc-aacf-fee22078caa2), elk als Grok-edit van die kar op wit.
Het onderstel, de wielen en de dissel blijven gelijk, dus de wielen draaien zoals nu; per variant verandert alleen de
hoogte van de plaat. Nog niet in het spel: wacht op de keuze van de opdrachtgever.

| naam | Grok | wat |
| --- | --- | --- |
| gevangen | 96185a1f-8fb0-49ba-992b-f3cfd9287442 | gevangenentransport: open traliekooi, stro, doek op het dak, hangslot |
| koets | e5515ac6-96ac-4645-b55c-f7ea7bb2aaae | koets van een notabele: kabine met koepel in blauw, zwart en goud, kwastjes, gordijn |
| handel | 07f05d85-b242-4efd-9f11-746539f5b52b | transport van een koopman: zakken, kruiken, opgerold tapijt, hout; platte bovenkant |
| beest | 06d982dd-3a10-40c0-b610-a9f6741fa025 | beestenkooi voor de arena: zware kooi, donker binnen, vel eroverheen |
| huif | d25d5ba8-487c-41c6-b917-2bf272c7b3f7 | huifkar: linnen huif met indigo streep en oker zigzag |
| oorlog | 4f9b83cc-dc23-4575-a4b6-f5ad3dd06e65 | oorlogskar van de bandietenclan: trom, speerrek, schilden, vaandel met hyenaschedel |

Afgekeurd: handel v1 2eaf0ff0-4451-4141-a7b7-fe2e2763b37e (touwen hingen over de wielen), de restyle-pogingen 0e5a5fda-8c5c-456a-8a64-c8cecba8302e en f7676e94-fe87-4f08-9f18-0a91ddf53b42 (zie onder).

Maten per plaat (voor een blok in `KV`, `h`, `wielY`, `wielR`, `hoog`; `wielen` blijft `[0.0864, 0.4602]`):
`maten.json`. `hoog` is zo gekozen dat het onderstel even groot blijft als nu (1,3 Amir bij 395 px).

Opnieuw bakken: `python3 tools/kar_variant_bak.py <namen>` (uit `bron/<naam>_uitsnede.png`, de uit de browser gehaalde
Grok-plaat van 2256 x 880). Bekijken in Stad 20 op de brug: `node tools/kar_variant_proef.js` (screenshots in `/tmp/kar_proef/`).

Let op bij inbouwen: de plekken van de twee Sack o' Fangs (`KV.zak.plekken`) zijn voor de kist; per variant opnieuw kiezen.

## Kleine karren voor twee hyena's (13-12-2026)

Grok maakt een kar niet korter: "platform 55 percent shorter" (c15a7b10-2643-4a00-86f7-3d2c3a129965) gaf alleen een kleinere kist en een kortere
dissel, het onderstel bleef even lang. Daarom is het korte onderstel in code geknipt uit de lege kar (0e5a5fda-8c5c-456a-8a64-c8cecba8302e):
`tools/kar_kort_knip.py` haalt een verticale strook uit het platform (x 490 tot 880, tussen de wielen) en een uit de
dissel (x 1350 tot 1760, met het eerste juk), met een zachte naad van 16 px; het hout loopt horizontaal, dus de naad is
onzichtbaar. Een juk blijft over, voor een paar hyena's.

| naam | wat |
| --- | --- |
| kort_kist | de schatkar (C) klein: de kist uit `kar.png` op 97% van zijn maat op het korte onderstel gezet (in code, geen Grok) |
| kort_kooi | gevangenentransport: Grok-edit van het korte onderstel (168f3164-bf2d-4361-a6b1-368ddc64fc41), kooi met donkere achterwand en stro |

`tools/kar_kort_bak.py` bakt ze op de schaal van de grote kar, op de wielstraal (Grok zoomt in een edit van het korte
onderstel 1,1 keer in en schoof de wielen iets uit elkaar). Maten: `maten_kort.json`. De hyena's staan in de proef op
`kvPlek` 1,3 en 1,65 (het juk zit op +0,91 Amir).

In de kooi past een zittende dorpeling (binnen ongeveer 0,85 Amir hoog). Een zithouding bestaat nog niet. Tekenen in
het spel kan zonder losse tralielaag: de dorpeling alleen tekenen waar de donkere achterwand zit, dan staan de spijlen,
het stro en het slot vanzelf voor hem.
