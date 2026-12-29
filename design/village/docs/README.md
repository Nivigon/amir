# Dorpsdecor voor Amir: Sun and Bone

Transparante PNG's voor het bouwen van dorpslevels. Magenta is weggekeyed met
een hue-gebaseerde score inclusief despill, dus geen roze randjes.

## Inhoud

| bestand | wat | spiegelbaar |
|---|---|---|
| village/cooking_shelter.png | open kookafdak met vuur | ja |

Van de acht platen zijn de vijf hutten, de voorgrondhut en de put op 29-12-2026 weggehaald: het spel gebruikt de
hutten en de put van het savannedorp (`notities/stijlproef.md`). Ze staan nog in de git-geschiedenis.

## Schaal

metadata.json geeft per asset `heightInPlayerHeights`: hoe hoog het object getekend
moet worden, uitgedrukt in de gerenderde hoogte van Amir. Dat werkt ongeacht het
canvasformaat of de zoomstand.

    drawH = amir.renderHoogte * heightInPlayerHeights
    drawW = drawH * png.width / png.height

Ankerpunt is midden onder. Zet het object 3 procent van zijn hoogte onder de grondlijn
(`sinkPct`), dan verdwijnt de rand van de zandplek in de grond.

Gecontroleerd tegen een screenshot van het spel: de ronde hut komt dan precies even
hoog uit als de hut die er nu al staat. Zie preview_testplaatsing.png.
