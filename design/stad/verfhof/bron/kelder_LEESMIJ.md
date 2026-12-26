# Verfhof (Dyers' Court), de kelder, 25-12-2026

Losse PNG's, niet verkleind, 1 Amir = 324 px, egaal belicht. Donker, fakkellicht en daglicht maakt het spel.
`plaatsing.json` zegt per stuk waar het staat, hoe groot en op welke laag. Het gebruikt dezelfde assen als de `plaatsing.json` van de buitenkant.
Ter controle is de kelder uit deze losse bestanden opnieuw opgebouwd. Alleen de zachte schaduwen, het licht en wat beweegt ontbreken dan.

## Stukken
| bestand | wat |
| --- | --- |
| `kelder_achterwand_a`, `_b` (en `_kaal`) | herhalen om en om: a, b, a_kaal, b_kaal. De kale zijn zonder oude leemplekken |
| `kelder_vloer_a`, `_b` | herhalen om en om |
| `kelder_eindmuur` | zijmuur links, rechts gespiegeld |
| `kelder_plafond`, `kelder_balkkop` | het bestaande plafond zonder de leem onderaan, en de gezaagde kop waar de schacht begint |
| `kelder_muurstuk_poort`, `valhek`, `poort_donker` | muur met doorzichtig gat, los hek, donkere gang erachter |
| `kelder_muurstuk_paneel` | muur met doorzichtig gat voor de bestaande traliedeur |
| `koepel`, `koepel_verf` | kale koepel, grijze verfvlek om te kleuren |
| `verfpot`, `verfpot_vloeistof`, `verfpot_verf` | kale pot, oppervlak van de verf, druipers |
| `kelder_trapwand` | schuine muur zonder treden, na Amir tekenen |
| `lichtschacht` | schacht onder het luik |
| `teerpot`, `teerplas` | los |
| `kelderluik_open` | zelfde kader en plek als `hof/kelderluik_dicht.png` van de buitenkant |

## Lezen van plaatsing.json
- Teken van lage naar hoge `laag`. Amir komt na laag 6.1 en voor laag 20.
- `knip_rechts` en `knip_boven`: daar voorbij niet tekenen, in Amir. Zo blijft de balk van het plafond vrij.
- `spiegel`: horizontaal gespiegeld binnen hetzelfde kader.
- `kleur`: de grijze lagen kleuren met kleur x grijswaarde / 150 (en niet hoger dan 255). Dekking blijft.
- `uit_het_spel`: een bestand dat al in de repo staat.

## Wat code moet doen
- **Straal, druppels, rimpels.** Lijst `verf`: x, begin en eind, kleur, `straal` of `drup`. Tom is akkoord met twee stralen en drie die druppen, in een eigen ritme. Teken ze na `verfpot_vloeistof` en voor `verfpot_verf`.
- **Vlammen en flakkerend licht.** Lijst `fakkels`. Frames 1 tot 16 zijn de lus, 17 tot 24 is het uitgaan.
- **Lichtbundel** door de schacht, met stofjes. 's Nachts uit of blauw.
- **Valhek** omhoog, achter het muurstuk langs.
- **Zachte schaduwen** naast en onder de losse muurstukken, koepels, potten en trap.
- Links van het paneel hangt geen fakkel: die hoek blijft donker voor het zegel.
- De kelder is alleen te zien als je erin bent.

`voorbeeld/` laat zien hoe het bedoeld is; `beweging.mp4` toont straal, druppels en vlammen. Dat is een voorbeeld, geen exacte eis.

## Waar het vandaan komt (alles 25-12-2026, https://grok.com/imagine/post/ plus de ID)
| stuk | Grok-ID |
| --- | --- |
| achterwand en vloer, kaal; ook gebruikt voor eindmuur, schacht en poort_donker | 9077a57c-72a3-4116-a781-014b0481d7e9 |
| achterwand, plekken oude leem | bcdefeab-956f-4758-9243-aada3bbe5a17 |
| muurstuk poort | baf0e2dd-7810-49f0-acb1-1457bc8d4ecb |
| valhek | e8f92a15-d28b-4692-8783-0239b827b543 |
| muurstuk paneel | b50550df-2931-43dd-9b7c-9cfaac58725f |
| koepel en pot, kaal | 6ca731a9-a064-4202-afe7-5e8d332e67ed |
| verflagen van koepel en pot | 1cdbb070-279e-429e-9a65-c13d687aa9f0 |
| teerpot en teerplas | 34e26b0e-b848-4bc7-93a2-17d6934a0ce3 |

Uit het spel: `kelder_plafond` en `kelder_balkkop` (`design/stad/kelder/binnen/plafond.png`), `kelder_trapwand` (`hof/trapwand_rechts.png` van de buitenkant), `kelderluik_open` (`design/stad/kelder_voor/bron/`, f1464eae-9d38-46da-bcbe-297a5a583f32). De baksteen in de koepel is in code gemaakt.
De platen zijn gemaakt van scherpe schermopnames op ware grootte, niet van de gedownloade Grok-originelen.
