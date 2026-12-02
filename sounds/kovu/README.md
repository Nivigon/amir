# Geluid van de inleverscène van Kovu

Voor de scène waarin Duka de Veteran's Axe (Reinier) aanneemt, hij breekt en Duka er Kovu, War Veteran's Scar van maakt.
Gekoppeld in `DKOVU.geluid` (zie "Duka en Kovu" in `notities/stad.md`). Uit ElevenLabs Sound Effects (versie #1 van elk, 1-12-2026):

- `bijl_neer.mp3`: de bijl op de toonbank (Heavy iron axe set down on a wooden shop counter)
- `breek.mp3`: de bijl breekt (Old iron axe head cracking and snapping apart, green magical hiss)
- `werk.mp3`: Duka werkt aan de stok (careful woodworking, knife shaving wood, cord wrapped tight)
- `omhoog.mp3`: Kovu omhoog (short warm magical shimmer rising)

En de speciale treffer van Kovu in het gevecht (`kovuSnd.raak`, zie "Kovu" in `notities/stokken.md`):

- `raak.mp3`: geen ElevenLabs maar gemengd met ffmpeg (2-12-2026): `sounds/bijl_raak.mp3` als inslag, met daaroverheen
  `omhoog.mp3` van 0,35 tot 1,25 s (+12 dB, 30 ms later) en de groene sis van `breek.mp3` van 0,5 tot 1,2 s (+6 dB, 60 ms
  later), samen 1 s met een limiter. Een eigen ElevenLabs-versie mag hem vervangen (zelfde naam).

De muziek `music/kovu.mp3` is 32 s uit de Suno-versie "Kovu, the Veteran's Scar" (dark ambient noir zoals Kivuli's
Lantern, 3:17): van 2:04 tot 2:36, met een fade in en uit, zodat de opbloei (2:25 tot 2:40 in het origineel) valt
rond het moment dat Duka Kovu omhoog houdt. Hij vervangt de winkelmuziek zolang de scène duurt (`DKOVU.sfeer.muz`).
