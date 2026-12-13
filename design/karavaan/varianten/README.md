# Kar-varianten (voorstel, 13-12-2026)

Zes ladingen op hetzelfde onderstel als `design/karavaan/kar.png` (Grok be79e5a0), elk als Grok-edit van die kar op wit.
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

Afgekeurd: handel v1 2eaf0ff0 (touwen hingen over de wielen), de restyle-pogingen 0e5a5fda en f7676e94 (zie onder).

Maten per plaat (voor een blok in `KV`, `h`, `wielY`, `wielR`, `hoog`; `wielen` blijft `[0.0864, 0.4602]`):
`maten.json`. `hoog` is zo gekozen dat het onderstel even groot blijft als nu (1,3 Amir bij 395 px).

Opnieuw bakken: `python3 tools/kar_variant_bak.py <namen>` (uit `bron/<naam>_uitsnede.png`, de uit de browser gehaalde
Grok-plaat van 2256 x 880). Bekijken in Stad 20 op de brug: `node tools/kar_variant_proef.js` (screenshots in `/tmp/kar_proef/`).

Let op bij inbouwen: de plekken van de twee Sack o' Fangs (`KV.zak.plekken`) zijn voor de kist; per variant opnieuw kiezen.
