# Twijfels Krijgsheer

## Sluipen
- sluipen_00: geen gezichtsverf (kwam uit de eerste proefronde met een raster). Opnieuw met kh_base.
- sluipen_05, 10: ook uit die proefronde; verf is er wel, maar check de ketting en de stand van het schouderstuk.
- sluipen_23 (IoU 0,63): voeten iets breder dan in het origineel.
- Schort: aan de randen blijven soms gele spikkels (anti-aliasing van de hulpkleur). Op te lossen met een kleine
  dilatatie van zone 2 bij het omkleuren.
- Stokken in de GIF: groen uit de oude speelframes geknipt (tools/krijgsheer/stokgroen.py), alleen ter beoordeling;
  de echte plaatsing doet Tom met Kovu in de Animeer tool.

## Stapslag
- Een hoorn in plaats van twee: stapslag_04, 07, 13, 14, 20 (zijaanzicht, de tweede hoorn valt weg). Vanaf 15 staat
  "BOTH green horns" in de pose-tekst, daarna ging het meestal goed.
- stapslag_21: Grok gaf de borst naar voren, het origineel toont al de rug (IoU 0,68). Opnieuw met `kh_pose_ssd`.
- stapslag_25: ook de borst naar voren terwijl 24 en 26 de rug tonen; flitst in de animatie. Opnieuw met `kh_pose_ssd`.
- stapslag_23: de ketting is ook op de rug te zien.
- stapslag_05, 06 (IoU 0,76 en 0,71): de voeten staan iets breder dan in het origineel (gemaakt voor de pose-tekst
  `kh_pose_ssa`); 07 en 08 zijn met die tekst wel goed.
