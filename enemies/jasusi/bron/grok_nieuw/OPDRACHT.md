# Opdracht: twee nieuwe clips voor Jasusi, de spion (Grok Imagine)

Voor het Claude Project dat de browser van de opdrachtgever bestuurt. Lees eerst de skill
`grok-imagine-prompts` (personages op magenta, begin- en eindframe, de lessen over Grok in de browser).

## Waarom

De aanval van de spion voelt anders dan die van de andere vijanden. Na de steek komt hij terug doordat
de aanval **achterstevoren** wordt afgespeeld (de steekclip en de tell terug, `bron/aanval_reeks.json`,
frame 171 tot 213), en hij springt van de ren in één beeld rechtop in frame 0 van de aanval en zakt dan pas
door tot de hurk. Er missen twee echte clips:

1. **Herstel**: van de gestrekte arm na de steek (aanval frame 124) terug naar de idle (idle frame 0).
2. **Inzet**: vanuit de ren afremmen en meteen laag in de hurk van de tell (aanval frame 27), zonder
   eerst rechtop te gaan staan.

## De beelden (staan klaar in deze map)

Alle vier 1650x1100, zuiver #FF00FF, de figuur 2,4 keer zo groot als in het spel (rond 740 px hoog), op
dezelfde grondlijn en op het ankerpunt van zijn lijf uitgelijnd, zodat begin en eind precies op elkaar passen.

| clip | eerste upload (eerste frame) | tweede upload (laatste frame) |
| --- | --- | --- |
| Herstel | `herstel_begin.png` (aanval 124) | `herstel_eind.png` (idle 0) |
| Inzet | `inzet_begin.png` (ren 22, iets naar rechts) | `inzet_eind.png` (aanval 27, iets naar links) |

De inzet reist: het eindbeeld staat 200 px links van het beginbeeld (de vaste regel uit de skill voor een
beweging met een pas). Het herstel staat op zijn plek.

De beelden staan op branch `claude/tender-volta-pdwybn` in `enemies/jasusi/bron/grok_nieuw/`. Krijg je ze niet
direct in de uploadknop van Grok, download ze dan via GitHub naar de Downloads van de opdrachtgever en kies ze
daar in het uploadvenster. Volgorde telt: de eerste upload is het eerste frame.

## Instellingen in Grok

Video, image-to-video, twee beelden (begin en eind), **6 s** (de kortste). Na het versturen niet wegnavigeren
van de postpagina. Typen in het promptveld geeft vaak een time-out maar komt wel door: na 10 tot 20 s een
screenshot en dan pas versturen.

## Prompt 1: Herstel

```
The first image is the first frame, the second image is the last frame. Animate the same man from the first image to the second image in one smooth, continuous motion. He stays on the spot, he does not travel.

Exactly one dagger in the entire picture. The hand that holds the dagger in the first image is the same hand that holds it in the second image, the whole time. The dagger keeps exactly the same size and shape.

He looks to the left the whole time, face in three-quarter view, mouth closed, a cold narrow look, no big drama in his face.

1. From the very first frame his stretched dagger arm follows through: it swings a little further forward, then drops down in a heavy arc in front of his body, the weight of the strike pulling it down.
2. He draws the dagger back to his hip on the right of the picture, the blade points forward and slightly down, exactly as in the second image.
3. At the same time his weight shifts back over his back leg, his front foot on the LEFT of the picture slides back a short way, his knees stay bent, he stays low and hunched.
4. His other hand opens and comes forward in front of him, fingers slightly clawed, as in the second image.
5. Then he holds still in that pose until the end, his shoulders slowly rising and falling with his breath.

He stays hunched the whole time and never stands up straight. His face never turns toward the camera.

Wide full-body shot: his whole body from the top of his cap to his slippers stays fully in frame at exactly the same size and position, with a margin on all four sides. The camera is locked: no zoom, no pan, no motion blur, no effects. No wind, his clothes do not flap. No dust, no sparks, no flash, no shadow, nothing on the ground.

Style identical to the first image: the same thin dark lines that vary in thickness, the same soft painted shading, the same muted dusty colours: cream kaftan, dark maroon vest, grey scarf, brown cap and brown slippers.

Background: solid flat magenta #FF00FF, nothing else in the picture.
```

## Prompt 2: Inzet

```
The first image is the first frame, the second image is the last frame. The same man is running to the left and brakes into a deep, low crouch, ready to strike. He TRAVELS a short way to the LEFT across the picture: in the last image he stands clearly further to the left, his feet never slide back to the right.

Exactly one dagger in the entire picture. It stays in the same hand for the whole clip, the hand at his back hip on the right of the picture, the blade pointing forward and down. His other hand stays empty.

He looks to the left at his target the whole time, face in three-quarter view, mouth closed, a cold narrow look, no big drama in his face.

1. From the very first frame his back leg swings forward and his foot plants on the ground far in front, on the LEFT of the picture, to brake.
2. His body sinks down over the planted foot, his knees bend deeply, his upper body leans forward and low, like a cat about to pounce.
3. He ends in the deep low crouch of the second image: thighs almost horizontal, both feet flat on the ground, the dagger low at his back hip, his free forearm resting on his front knee. His knees never touch the ground, he is not on all fours.
4. Then he holds still in that crouch until the end, his back slowly rising and falling with his breath.

He stays low the whole time and never stands up straight. His face never turns toward the camera.

Wide full-body shot: his whole body from the top of his cap to his slippers stays fully in frame at exactly the same size, with a margin on all four sides. The camera is locked: no zoom, no pan, no motion blur, no effects. No wind, his clothes do not flap. No dust, no sparks, no flash, no shadow, nothing on the ground.

Style identical to the first image: the same thin dark lines that vary in thickness, the same soft painted shading, the same muted dusty colours: cream kaftan, dark maroon vest, grey scarf, brown cap and brown slippers.

Background: solid flat magenta #FF00FF, nothing else in the picture.
```

## Nakijken per clip

Bekijk de frames zelf (contactsheet, zie de skill: de video als blob in een eigen video-element). Goed is:

- één dolk, steeds in dezelfde hand, even groot;
- hij blijft laag en gebukt, komt niet rechtop, draait niet naar de camera;
- het herstel heeft echt gewicht (de arm valt door, hij is niet teruggespoeld);
- de inzet reist naar links en remt, de voet glijdt niet terug;
- geen stof, grond, schaduw of flits; de camera staat stil.

Hooguit drie pogingen per clip. Mislukt het, benoem dan wat goed bleef en wat fout ging, pas de prompt aan
en zet de les in de skill (dat is de afspraak in de skill zelf).

## Opleveren

- De goedgekeurde clip als mp4 in `enemies/jasusi/bron/`, met de Grok-ID in de naam (regel 18):
  `aanval_herstel_clip_grok_<id>.mp4` en `aanval_inzet_clip_grok_<id>.mp4`.
- De link naar de Grok-pagina (`https://grok.com/imagine/post/<id>`) aan de opdrachtgever.
- Per clip een korte notitie: vanaf welk frame de beweging begint, waar hij stil gaat staan, en wat opviel.

Het knippen, keyen, uitlijnen en inbouwen gebeurt daarna in een Claude Code-sessie (de kaftan, de dolk en de
rand gaan door `tools/jasusi_kaftan.py` en `tools/jasusi_dolk.py` (de rand van `jasusi_rand.py` is er sinds 07-12-2026 af), en de terugweg in
`JAS.sets.aanval` gaat dan naar de herstelclip; de ren gaat via de inzet de aanval in vanaf frame 28).
