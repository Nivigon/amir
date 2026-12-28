# Joyembe en de Mystery Mission

Missie 2 van de Mystery Mission, gebouwd op 28-12-2026 in **Joyembe: Test 1** (Test Lab, Elite tests, Joyembe). **Nog niet in Survival en Co-op**
(Tom). De bouwtekst met alle besluiten staat in `notities/mystery-mission/overdracht.md`; hier staat hoe het in het spel zit.

## Het verloop (`MIS`, `misS.fase`)

| fase | wat er gebeurt |
| --- | --- |
| `geen` | E bij Jeradi geeft een keuze: de envelop voor 20 goud, of Not now. Het level begint met 40 goud (`MIS.begin`) |
| `brief` | de envelop zit in de tas (`INV_DING.missie`), met de knop Open. Je kunt hem niet laten vallen (`invVast`) |
| `lezen` | openen is aannemen: het venster (`misVenster`) met Jeradi's stem. Het spel loopt door |
| `melding` | na Close (ook E of Escape; de stem stopt) de zijmelding. E of de knop "I understand" laat hem naar het boekje vliegen |
| `actief` | na `MIS.komNa` komt Joyembe (`joyKom`), nooit eerder. Wie de melding laat staan krijgt hem na `MIS.meldMax`; begint het gevecht, dan vliegt de melding vanzelf |
| `gelukt` | Joyembe is dood (`joyDood` vanuit `banDoodTel`). Terug naar Jeradi, zijn wolkje zegt Reward |
| `zak` | de zak zit in de tas (`INV_DING.mzak`) |
| `klaar` | geopend: goud, soms een ding van Kivuli of een kalebas (`MIS.zak`, uit knikkerzakken). Daarna is het level uit |
| `mislukt` | Amir ging dood voor het gelukt was: "Mission failed", het questlog is leeg en het goud is weg |

- Het doek (`#mislaag`, `#misdoek`) is altijd 1080 hoog en schaalt met het venster mee (`misDoekMaat`), met de maten van `design/missie/proef/`.
  Het tekent op zijn eigen klok (`misRaf`), maar staat stil in de pauze.
- **De stem is de klok van de woorden**: loopt het geluid, dan volgt `misS.v.t` de `currentTime`. Staat het geluid uit, dan loopt de tijd gewoon door.
  Zolang het venster open is, zegt Jeradi niets anders (`jerSpeel`) en is zijn wolkje weg.
- **Het questlog** is een regel in `MENUBALK`: het boekje staat in elk level, zonder missie met "You have no missions." (`MIS.log.geen`, sinds het Kill Book). Toets **L**; hij sluit de tas en het Kill Book, en andersom. De lichtlaag zit nu op **Shift+L**.
  Het paneel staat op de plek van de zijmelding, zodat het niet over het gevecht ligt.

## Joyembe (`JOY`, `s.joy`)

- Een gewone bandiet uit een eigen map (`enemies/bandiet_joyembe/`, `banVariant` geeft `'joyembe'`), zonder vault en hurkpakket.
- **12% groter** (`s.maat`): `banScale()` rekent met `banMaat`, en die staat alleen op zijn maat terwijl hij aan de beurt is (in `updateBandieten` en in
  de tekenlus). Tekenen, raakvak, kling en dolk gaan dus vanzelf mee. Reken je buiten die twee plekken iets voor hem uit, zet `banMaat` dan zelf.
- **Naam en balk** met een streepje per leven, zonder kroontje (`joyBalkTeken`). Niet `s.aanvoerder`: dat speelt bij zijn dood het level uit.
- **Zijn gevecht** (`joyStap`): eerst komt hij aanlopen (`loop`). Binnen `JOY.wakker` Amir, of als je hem of een wacht raakt, begint het gevecht (`joyWek`).
  Dan trekt hij telkens een knikker: staan en een dolk werpen, of zelf komen slaan. Sta je dichterbij dan `JOY.dichtbij`, dan altijd het zwaard.
- **De sluipaanval werkt niet op hem** (`sluipVrij`): die heeft hij niet in zijn eigen kleuren.
- **Zijn lijk blijft liggen** (`s.blijft`): de lage zwaai veegt hem niet weg en hij telt niet mee voor het lijkenplafond.
- **Zonder ketting en sjaal.** Daar zijn geen ankerpunten voor in alle animaties (look, flinch, idle_in en schouder_sta ontbreken), en Tom wilde ze alleen
  als ze overal goed zitten.

## De raaf (`s.raaf`)

De beelden, geluiden en het opvliegen komen van de raaf uit `notities/raaf.md`. Zijn standen: `zit` (schouder), `op` (schrik en wegvliegen), `weg`, `land`,
`neer`, `lijk`. De plek op zijn schouder staat per beeld in `JOY.raaf.nek` (alleen walk en idle, verder is hij al weg). Hij landt zodra Joyembe stil ligt.

## De lijfwachten (`s.lw` 1 of 2, `s.heer`)

- Gewone schildbandieten met eigen plaatjes: het lijf uit `wacht1/` en `wacht2/`, het schild uit `leer/`, dezelfde bestandsnamen als de gewone. Wat daar
  niet staat (Amir in de executie, de speer, de wond) komt uit de gewone bank (`schbLaagImg`, `exeLaagImg`). Teken je ergens een laag van een
  schildbandiet, gebruik dan die twee functies.
- **Zes klappen voor drie standen**: `schildAf` haalt bij een wacht een halve stand weg (`s.schildHalf`), bij een gewone een hele. Alles wat dubbel telt
  (True Flight, een slag van de Gold King, Kovu, stof in de ogen) haalt er dus twee helften af. De Shield Piercer, de sluipaanval en de counter van de Gold King
  breken het schild nog steeds in een keer.
- De balk (`lwSchildBalk`): drie balken in #7d1111, elk twee helften.
- Ze lopen aan weerszijden met hem mee en vechten pas als hij wakker is. In het gevecht keren ze terug als ze meer dan `JOY.lijn` Amir van hem weg zijn
  (`lwStap`). Sterft hij eerst, dan vechten ze door.

## Beelden maken

`tools/joyembe_maak.py` (Joyembe), `tools/joyembe_wachten.py` (de lijven) en `tools/joyembe_schild.py` (het leren schild). Daarna de kleine set met `verwerk`
uit `tools/gen-klein.py` voor alleen die mappen, en `tools/gen-offline-manifest.py`.

## Nakijken

`node tools/joyembe_test.js [map] [--deel missie|gevecht|wacht|mislukt|sandbox]`. In de sandbox staan de knoppen onder Joyembe (`sbJoyembe`).

## Nog open voor Tom

- De levens (5), de maat (12%), de prijs en de inhoud van de zak zijn voorlopig.
- Voor Survival en Co-op: waar je de envelop koopt, wanneer de missie aan het eind van een ronde mislukt, of een ongeopende envelop door te geven is, en de
  knikkerzak per bezoek. Over het netwerk is nog niets gebouwd.
