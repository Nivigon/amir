# Dorpsdecor voor Amir: Sun and Bone

Transparante PNG's voor het bouwen van dorpslevels. Magenta is weggekeyed met
een hue-gebaseerde score inclusief despill, dus geen roze randjes.

## Inhoud

| bestand | wat | spiegelbaar |
|---|---|---|
| village/cooking_shelter.png | open kookafdak met vuur | ja |
| village/foreground/hut_round_back_closeup.png | grote achterkant als voorgrondlaag | ja |

Van de acht platen zijn de vijf hutten en de put op 29-12-2026 weggehaald: het spel gebruikt de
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

## Nog te maken

De voorgrondhut is een opgeschaalde versie van hut_round_back.png. Bruikbaar, maar
voor een echte close-up is een nieuwe generatie scherper. Grok-prompt daarvoor:

    Using the attached hut as the exact style reference (same line weight, same colour
    palette, same mud and straw texture), draw a DIFFERENT hut in that identical style:
    a large round African village hut seen from BEHIND, close up, filling the entire
    frame from top to bottom, viewed straight on at eye level. Cracked sun-dried mud
    wall in warm tan and ochre filling most of the frame, with visible plaster patches,
    hairline cracks and a coarse surface. NO door on this side. The lower edge of a
    thatched roof of dry straw with a ragged fringed edge crosses the top of the frame.
    Leaning against the wall: a bundle of firewood and a woven basket. Tufts of dry
    savannah grass and a few grey rocks along the bottom. Style: clean 2D cartoon,
    thick black outlines, flat colours with light cross-hatch texture, in the style of
    Blood and Mead. Solid magenta #FF00FF background, nothing else in frame, no shadow
    on the background, no ground plane, no sky. No motion blur, no effects, no text.
