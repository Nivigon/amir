# Twijfels Krijgsheer

## Sluipen
- Gerepareerd (30-11 middag): 00 (verf), 07-09 (stap), 11-13 en 25-27 (open hand naar de grond), 16 en 19 (blik naar
  links), gele spikkels weg, nette groene stokken. Zie "Sluipen reparatie" in LOG.md.
- sluipen_05 en 10: ook opnieuw gedaan (verf ontbrak, de oude ref_sluip.png heeft zelf geen verf).
- sluipen_11: ogen dicht, net als in het origineel (11-13 hebben daar lege ogen); in de nieuwe 12 en 13 zijn ze open.
- sluipen_09: voeten dicht bij elkaar, maar de knieen staan iets breder dan in het origineel.
- sluipen_25, 26: de voeten staan 3-5 px hoger dan in het origineel (gelijk met 27).
- sluipen_23 (IoU 0,63): voeten iets breder dan in het origineel.
- De stokken staan op de plaatsing uit plaatsing.json (gemaakt voor het oude lijf). Bij 11-13 en 25-27 ligt de voorste
  stok onder de open hand op de grond; de echte Kovu-plaatsing doet Tom in de Animeer tool.

## Stapslag
- Een hoorn in plaats van twee: stapslag_04, 07, 13, 14, 20 (zijaanzicht, de tweede hoorn valt weg). Vanaf 15 staat
  "BOTH green horns" in de pose-tekst, daarna ging het meestal goed.
- stapslag_19, 20, 21: opnieuw (30-11, 13:30): schouderstuk nu links in beeld, 21 met de rug naar de kijker en zonder leren band op de rug.
- Tom: geen leren band op de rug als hij gedraaid is. 22-27 moeten daarom nog opnieuw met `kh_pose_ssd2` (en 25 ook voor de borst).
- stapslag_25: ook de borst naar voren terwijl 24 en 26 de rug tonen; flitst in de animatie. Opnieuw met `kh_pose_ssd`.
- stapslag_23: de ketting is ook op de rug te zien.
- stapslag_05, 06 (IoU 0,76 en 0,71): de voeten staan iets breder dan in het origineel (gemaakt voor de pose-tekst
  `kh_pose_ssa`); 07 en 08 zijn met die tekst wel goed.
