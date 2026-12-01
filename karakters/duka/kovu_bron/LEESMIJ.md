# Duka: Veteran's Axe inleveren en Kovu teruggeven (bronclips)

Gemaakt op 1-12-2026 met Grok Imagine. Duka staat achter de toonbank en kijkt driekwart naar RECHTS
(naar de klant). Het startbeeld is idle_00 gespiegeld, dus deze set hoeft in het spel niet gespiegeld te
worden om naar de klant te kijken.

## Waar het voor is
Reinier (de bijlveteraan, elite) laat soms Veteran's Axe vallen, die alleen een stokspeler kan pakken. Die
speler levert de bijl in bij Duka. Duka neemt hem aan, bekijkt hem, legt hem op de toonbank (daar speelt het
spel de breekanimatie die Tom zelf maakt), werkt hem om tot Kovu, War Veteran's Scar, en geeft hem terug.
Geen tweede personage; Duka doet alles alleen.

## De groene balk
Duka houdt geen bijl vast maar een fel groene balk (#00FF00). Die keyen we eruit, en het spel tekent op die
plek en in die hoek de echte bijl (clip 1 en 2) of Kovu (clip 4). Haal per frame het midden en de hoek van
het groene vlak op (bijvoorbeeld met de hoofdas van de groene pixels) en sla die op als ankerpunt bij het
frame.
Let op: in clip 4 is de balk een soort klos geworden, met platte uiteinden. Hij is nog wel groen, maar
gebruik voor de hoek de lange as van de klos.

## Bestanden
Alle mp4's zijn 960x960, 24 fps. Het magenta is niet helemaal zuiver (videoruis), dus key met de clean key
en een magenta-despill (de tulband is paars, dus kijk hem na, zie notities over duka_knip/tulband_herstel).

| bestand | wat | bruikbaar | opmerkingen |
|---|---|---|---|
| clip1_aannemen.mp4 | armen los, handen open naar rechts, balk verschijnt, naar de borst, bekijkt hem | frame 1 tot het eind; stilstand aan het eind wegknippen | begint op het startbeeld, eindigt op pose A |
| clip2_bekijken.mp4 | draait de balk, buigt ernaartoe, fluit met getuite lippen (frames 81 tot 102), knikt | **frames 1 tot ongeveer 126** | **frames 133 tot 145 NIET gebruiken**: daar rolt hij met grote witte ogen naar boven (clownesk, afgekeurd door Tom). Frame 126 lijkt sterk op frame 1, dus 1 tot 126 sluit aan |
| clip3_werken.mp4 | laat de balk zakken en los, buigt voorover, werkt met de handen op heuphoogte | intro 1 tot ongeveer 60; **lus 110 tot 193** (84 frames, 3,5 s) | de lusnaad (193 naar 110) is rustiger dan een gewone frame-overgang. Kortere lus kan ook: 157 tot 184 (1,17 s). Tempo is ongeveer een draai per 0,4 s (sneller dan gevraagd). Tijdens de lus speelt het spel de breekanimatie op de toonbank |
| clip4_overhandigen.mp4 | komt overeind met de balk rechts, houdt hem trots rechtop op schouderhoogte, hand op de buik, strekt de arm, balk vliegt rechts weg, armen over elkaar | vanaf ongeveer frame 26 | eindigt op het startbeeld (armen over elkaar), sluit dus aan op idle. De lange hold met de balk omhoog (ongeveer frames 50 tot 160) mag korter. Op ongeveer frame 169 verlaat de balk zijn hand: daar laat het spel Kovu naar de klant gaan |
| clip5_vertellen.mp4 | Duka vertelt (Tom, 2-12-2026): kijkt naar de balk, kijkt op en praat, gebaart een keer met zijn vrije hand naar de klant, kijkt weer naar de balk | alles (1 tot 241) | Toms clip was 928x928 en net iets anders gekadreerd: op 1,0175 geschaald en op (7, 8) gezet in een doek van 960 magenta, zodat hij op clip 2 frame 126 valt (IoU 0,99). Begint in pose A, eindigt naar de balk kijkend. Het spel kiest een eigen route erdoor (`DKOVU.vertel.weg`) |
| duka_start_1400_rechts.png | startbeeld (idle_00 gespiegeld, 1050 px hoog op 1400x1400 magenta) | | begin van clip 1, eind van clip 4 |
| duka_clip3_f110_1400.png | frame 110 uit clip 3, opgeschaald | | was het startbeeld voor clip 4 |

## Aansluitingen (gemeten)
- Startbeeld, clip 1, clip 2 en clip 3 hebben dezelfde maat en plek (figuur 713 px hoog in 960, grondlijn
  op y=867). Clip 4 eindigt ook op die maat. Een offset per clip is dus niet nodig, wel even nameten.
- **Clip 3 naar clip 4 is een zwak punt.** Grok liet clip 4 twee keer dieper gebukt beginnen dan de lus
  van clip 3 (kop ongeveer 100 px lager). Het dichtste aansluitpunt is clip 3 frame 193 naar clip 4 frame 26
  (afstand 7,6 tegen 0,8 voor gewone buurframes), dus zonder hulp zie je een sprong. Voorstel: laat de lus
  eindigen op frame 193 en ga met een korte crossfade (3 tot 4 frames) naar clip 4 frame 26. Duka staat achter
  de toonbank, dus zijn benen vallen grotendeels weg. Tom wil geen zichtbare fouten: laat hem de overgang
  beoordelen in het spel.

## Volgorde in het spel
startbeeld/idle, clip 1, clip 2 (1 tot 126), het vertellen (clip 5, zie `DKOVU.vertel.weg`), clip 3 intro, clip 3 lus (110 tot 193, herhalen zolang de
breekanimatie loopt), crossfade, clip 4 (vanaf 26), idle.

## Grok-posts (voor als er opnieuw gegenereerd moet worden)
- pose A (balk horizontaal voor de borst): https://grok.com/imagine/post/e92a2575-5967-4172-9164-6e962dbab962
- pose B (balk rechtop naar rechts): https://grok.com/imagine/post/67c0eef6-7dec-46c5-a449-f40140eecc18 (niet nodig gebleken)
- clip 1: https://grok.com/imagine/post/2aada55d-89e9-4504-8631-0f58036fda1b
- clip 2: https://grok.com/imagine/post/dc88cfff-5727-4933-9d04-d1b2325c3a8a
- clip 3: https://grok.com/imagine/post/5b1bab71-3d65-44dd-a649-76f93c7537cb
- clip 4: https://grok.com/imagine/post/dfe08466-4763-4d21-a229-29a19b1e1245
- clip 5: van Tom (2-12-2026), uit pose A met zijn prompt "Duka stands on the spot and tells a story"

Geluid (fluitje, krak, werkgeluiden) komt later via ElevenLabs.
