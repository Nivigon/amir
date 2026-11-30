# Twijfels Krijgsheer

## Sluipen
- Gerepareerd (30-11 middag): 00 (verf), 07-09 (stap), 11-13 en 25-27 (open hand naar de grond), 16 en 19 (blik naar
  links), gele spikkels weg, nette groene stokken. Zie "Sluipen reparatie" in LOG.md.
- sluipen_05 en 10: ook GEEN gezichtsverf (uit de eerste proefronde). Niet opnieuw gedaan (Tom: de andere 16 laten
  staan); in de GIF knippert de verf daardoor bij 05 en 10. Opnieuw met `kh_pose_sr0`-achtige verfzin als Tom dat wil.
- sluipen_11: ogen dicht, net als in het origineel (11-13 hebben daar lege ogen); in de nieuwe 12 en 13 zijn ze open.
- sluipen_09: voeten dicht bij elkaar, maar de knieen staan iets breder dan in het origineel.
- sluipen_25, 26: de voeten staan 3-5 px hoger dan in het origineel (gelijk met 27).
- sluipen_23 (IoU 0,63): voeten iets breder dan in het origineel.
- De stokken staan op de plaatsing uit plaatsing.json (gemaakt voor het oude lijf). Bij 11-13 en 25-27 ligt de voorste
  stok onder de open hand op de grond; de echte Kovu-plaatsing doet Tom in de Animeer tool.

## Stapslag
- Een hoorn in plaats van twee: stapslag_04, 07, 13, 14, 20 (zijaanzicht, de tweede hoorn valt weg). Vanaf 15 staat
  "BOTH green horns" in de pose-tekst, daarna ging het meestal goed.
- stapslag_21: Grok gaf de borst naar voren, het origineel toont al de rug (IoU 0,68). Opnieuw met `kh_pose_ssd`.
- stapslag_25: ook de borst naar voren terwijl 24 en 26 de rug tonen; flitst in de animatie. Opnieuw met `kh_pose_ssd`.
- stapslag_23: de ketting is ook op de rug te zien.
- stapslag_05, 06 (IoU 0,76 en 0,71): de voeten staan iets breder dan in het origineel (gemaakt voor de pose-tekst
  `kh_pose_ssa`); 07 en 08 zijn met die tekst wel goed.
