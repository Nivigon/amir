# Overdracht: kelderingang van voren en de aanbouw (Ishmul)

Stand 14-12-2026. Alleen art en proefbeelden: er zit nog niets van in het spel. De plek in het spel kiest Tom nog;
de Water Court bij Duka was alleen de proefplek en wordt het waarschijnlijk niet.

Niet te verwarren met het kelderluik in zijaanzicht (`KELDER`, Stad 14, `design/stad/kelder/`, zie `notities/stad.md`)
en de kelderzaal onder de grond (`notities/kelder.md`). Dit is een kelderingang recht van voren, tegen een gebouw.

## Wat er ligt

| bestand | wat | Grok |
| --- | --- | --- |
| `design/stad/kelder_voor/bron/grok-image-f828dea6-2b61-49a1-81c3-8f3aaafdf867.jpg` | kelder dicht (goedgekeurd) | https://grok.com/imagine/post/f828dea6-2b61-49a1-81c3-8f3aaafdf867 |
| `design/stad/kelder_voor/bron/grok-image-f1464eae-9d38-46da-bcbe-297a5a583f32.jpg` | kelder wagenwijd open | https://grok.com/imagine/post/f1464eae-9d38-46da-bcbe-297a5a583f32 |
| `design/stad/aanbouw/bron/grok-image-dcd3172d-868a-49b1-b5c1-0210a2536910.jpg` | aanbouw, drie ontwerpen naast elkaar op een vel | https://grok.com/imagine/post/dcd3172d-868a-49b1-b5c1-0210a2536910 |
| `design/stad/kelder_voor/proef/` | proefbeelden in de Water Court (dicht en open, elke aanbouw) en de twee basisbeelden | |
| `tools/kelder_voor_proef.py` | zet een aanbouw en een kelder in het basisbeeld, voor een snelle blik | |

Alle drie op wit. Nog niet geknipt: dat is de eerste stap bij het inbouwen (wit wegknippen zoals elk decor, zie
`notities/art-stijl.md`).

## De kelder

- Een dubbel luik met de deuren tegen elkaar (dunne naad, grendel erover), een zware houten rand eromheen en een
  bleke leemrand. Het hout is in Grok opnieuw geschilderd naar de deur van Duka: warm donkerbruin, geen witte plekken.
- Kijkhoek: licht van boven, zodat je het luik ziet liggen. Tom vond dit goed; los op straat voelde het raar, tegen een
  muur leest het meteen als kelder.
- Maat in de proef: 0,65 Amir hoog (het hoogste punt van de leemrand), ongeveer 1 Amir breed.
- **Open**: beide deuren plat opengeklapt naar links en rechts, een donker gat met de bovenste treden die in het zwart
  verdwijnen. Bewust geen licht of gloed in het gat: Tom wil ingame particles en licht (of iets anders) eruit laten
  komen, zodat je ziet dat daar iets is. De open plaat is breder dan de dichte (de deuren steken buiten de leemrand).
- **Let op, het kader**: Grok maakte in de open stand het kozijn iets kleiner. Zet open en dicht op hetzelfde kader
  (leemrand op dezelfde plek en maat) voor je ze wisselt, net als bij de kar (`tools/kar_variant_bak.py`), anders
  springt de rand. `kelder_voor_proef.py` schaalt open nu met de factor van dicht, dat is nog niet pixelprecies.
- Kier-stand: niet gemaakt (Tom vond open en dicht genoeg). Mocht hij komen: edit van de dichte plaat, nooit van de open.

## De aanbouw

- Een herbruikbaar stuk kale leemmuur van een verdieping, om tegen de gebouwen van de stad te zetten als stijlvolle
  verlenging, breed genoeg voor de kelder ervoor. Geen deuren of ramen, de onderste helft leeg.
- Drie ontwerpen op het vel, alle drie goed voor Tom: 1 kantelen en balkkoppen (meest Ishmul), 2 verhoogd midden met een
  band van driehoekjes (meest karakter), 3 plat dak met houten rand, balkkoppen en een luchtgat (rustigst, het luchtgat
  past bij een kelder).
- Op het vel is de afgesneden kant links (hij loopt daar door in het huis). Staat het huis rechts, spiegel hem.
- Grok maakte ze hoger dan breed. Breder maken: de middenstrook oprekken en de randen laten (dat doet de proeftool).
- Leemkleur in de proef afgestemd op de lichte muur van Duka; ingame kleurt de engine (`tint`) en het licht mee, dus
  beoordeel de kleur ingame.

## Wat de proef liet zien (en nog moet in het spel)

- Schaduw maakt het: een zachte slagschaduw op de muur (zon rechts, dus iets naar links) en een contactschaduw op de
  straat. Zonder voelde de kelder los.
- Een losse drempel van donkerdere steen over de overgang naar de straat, in code, herbruikbaar bij andere luiken.
  Grok negeerde de drempel in een edit.
- Een luifel of galerij van het huis ernaast hoort ervoor te blijven (de proeftool plakt de luifel van Duka terug).
- Ideeen om het kelder-gevoel te versterken: een klein traliegat laag in de aanbouw, de onderrand iets onder
  straatniveau laten zakken, en vooral de open stand met wat eruit komt.

## Lessen voor Grok (voor het logboek van de skill grok-environment-asset)

- Nieuw maken met twee Ishmul-uitsneden als stijlreferentie (de gevel met Amir en de stadsmuur) werkte; een oud
  zijaanzicht als referentie trekt Grok naar die kant.
- "Draw three different designs side by side" gaf drie bruikbare aanbouwen in een beeld; "3 to 4 variants" geeft er een.
- Elke stap als edit van de goedgekeurde plaat: deuren tegen elkaar en houten rand (496fc26e-4b01-45ea-ae9d-16129046026e),
  hout opnieuw (f828dea6-2b61-49a1-81c3-8f3aaafdf867), open (f1464eae-9d38-46da-bcbe-297a5a583f32). De vorm bleef staan.
- Een uitsnede van de deur van Duka als tweede beeld bij een edit nam de houtkleur over en haalde de witte plekken weg
  (bij de kar deed een tweede beeld niets, maar daar ging het om een hele andere stijl).
- "The inside is dark, never white, no light, no glow" gaf een donker gat met treden: diepte zonder gebakken licht.
- Een klik op een prompt-chip in Grok zet een oude prompt terug in het veld: altijd de verzendknop gebruiken.
- Afgewezen tussenstappen: 8ccf90f5-b23a-4ac5-956b-e02f2d3e7ca2 (plat, deuren los), 9b97939a-17c1-4e9d-b2cc-979844022e7c
  (rechtop, leek een kastje).
