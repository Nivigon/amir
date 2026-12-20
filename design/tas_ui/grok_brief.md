# Opdracht: de bouwset voor het tasscherm (Grok Imagine)

Dit bestand is zo geschreven dat je het in zijn geheel in een Claude-project op claude.ai kunt plakken (of als
projectbestand kunt toevoegen). Die Claude helpt dan met de beelden in Grok Imagine, in de browser. Alles wat hij
moet weten staat hieronder; hij heeft de repo niet nodig.

---

## Voor Claude in het project: wie, wat, waarom

Je helpt Tom met de beelden voor zijn browsergame **Amir: King of Africa**, een 2D side-scroller. Tom spreekt
Nederlands; praat Nederlands met hem, kort en stap voor stap, zonder em-dashes (lange gedachtestreepjes). De prompts
voor Grok zijn **Engels**.

**Het doel.** Het tasscherm (de inventory, toets I) moet er net zo mooi uitzien als de winkel van Duka en de jas van
Kivuli. Die zijn mooi omdat ze **geschilderd** zijn, niet opgebouwd uit vlakjes en randjes. We maken daarom een
**bouwset**: een paar losse, geschilderde onderdelen waarmee de code elke tas opbouwt, zoals de tassen in World of
Warcraft werken (één venster, het raster groeit mee met de tas). Het uiterlijk van WoW nemen we niet over, alleen dat
idee.

Er zijn vier tassen: Cloth Bundle (4 vakjes), Ochre Pouch (6), Trader's Sack (8), Hunter's Pack (10). Er komt
**geen achtergrond per tas**: de code rekt de rand op en zet meer of minder vakjes neer; het plaatje van de tas komt
in het kopje.

**De stijl** is die van de bestaande winkelonderdelen (referentie 1): zacht geschilderd, warm, verweerd, rustige
vlakken, **geen zwarte inktlijnen**, aardse kleuren (donkerbruin leer, oud hout, linnen, messing en goud). Het spel
speelt in een Afrikaanse wereld: geometrische randen (driehoekjes, zigzag), gestikt leer, touw, messing.

## De referentiebeelden (Tom uploadt ze in het project en in Grok)

Uit de repo `nivigon/amir`, branch `claude/upbeat-mayer-ybc93e` (na een merge: `main`):

1. `design/winkel_ui/bron/vel1.png`: het vel waarmee de winkelonderdelen zijn gemaakt (doek met geometrische rand,
   leren label met lus, houten bord, gouden munt). **Dit is de stijlreferentie voor elke prompt.**
2. `design/tas_ui/ref/kivuli_jas.jpg`: Kivuli's jas in het spel, het niveau dat we willen halen.
3. `design/tas_ui/ref/opzet_d2.jpg`: een ruwe opzet van het tasscherm (alleen voor de indeling: snelvakken Q, R en T
   bovenaan, de tas eronder, de uitleg en de knoppen onderaan). **Niet als stijl gebruiken**: die textuur is juist
   wat we kwijt willen.

## Werkwijze die al eens gewerkt heeft

De winkelonderdelen kwamen uit **één vel**: alle stukken naast elkaar op wit, in één generatie, met vel1 als
stijlreferentie. Dan zijn ze vanzelf een familie. Doe het hier net zo: twee vellen, elk met een paar onderdelen.

Harde eisen voor elk vel (zet ze in de prompt, ze staan er al in):
- **Zuiver wit #FFFFFF**, egaal, geen verloop, geen schaduw op de achtergrond (de code knipt wit weg; grijs geeft een
  rand).
- **Recht van voren**, plat, geen perspectief, geen kanteling.
- **Leeg**: geen tekst, geen letters, geen cijfers, geen voorwerpen in de vakjes. De code zet die erin.
- Elk onderdeel los, met witruimte ertussen, en niets anders in beeld.
- Grok weegt wat vooraan staat het zwaarst; de prompts zijn daarop geschreven. Verander de volgorde niet zonder reden.
- Vraag liever een nieuwe generatie dan een edit op een edit: edits drijven af.

## Vel 1: het paneel en het vakje

Upload referentie 1 (vel1.png) als beeld bij de prompt.

```
Create a NEW image. A sprite sheet of three separate game UI pieces for a bag inventory, laid out side by side with
generous white space between them, on a pure flat white background (#FFFFFF, no gradient, no shadow on the
background). Strictly front view, flat, no perspective, no tilt.

The reference image is ONLY for the art style, the painting technique and the colour palette: soft painted, warm,
weathered, calm flat areas, no black ink outlines. Do not copy its shapes. Simple, calm, not over-detailed.

Piece 1, on the left, the largest: a wide rectangular panel of dark brown tanned hunter's leather, like the inside
flap of a travel bag laid flat. Its border is a band of thicker leather with a single row of hand stitching running
all around, and a narrow woven band with a simple geometric zigzag pattern in the same style as the cloth border in
the reference. The four corners are reinforced with small leather corner patches held by two brass rivets each.
The border looks exactly the same along the whole length of each edge, so it can be stretched. The middle of the
panel is plain smooth leather, evenly lit, with no marks, no holes, no loops, no strings, no seams, no pockets.

Piece 2, in the middle: one single empty square slot pressed into the same dark leather, like a deep square pocket
or a hollow stamped into the leather, with a raised stitched rim. The inside of the hollow is darker and shadowed,
and completely empty.

Piece 3, on the right: the exact same square slot as piece 2, but its rim is lined with a thin band of polished
warm gold that catches the light, as if this slot is selected. Also completely empty.

No text, no letters, no numbers, no items, no icons. Clean game-asset sprites, only these three pieces on white.
```

Waar je op let bij de uitslag:
- De rand van het paneel moet **langs elke kant gelijk** zijn (geen motief dat maar één keer voorkomt, behalve in de
  hoeken), anders kan de code hem niet oprekken.
- Het midden **egaal**: geen gaten, lussen of naden. Het leer van de winkel (`leer.png`) had bovenaan een ophanggaatje
  en dat gaf witte halve maantjes toen het herhaald werd.
- Vakje 2 en 3 even groot en gelijk van vorm.
- Kleur: donker en warm, zodat de spullen (lichte kalebassen, rood, goud) er goed op lezen.

## Vel 2: het kopje en de kleine onderdelen

Upload referentie 1 (vel1.png) en, als vel 1 gelukt is, het gekozen vel 1 als tweede beeld, zodat het leer gelijk
blijft.

```
Create a NEW image. A sprite sheet of four separate small game UI pieces, laid out side by side in one row with
generous white space between them, on a pure flat white background (#FFFFFF, no gradient, no shadow on the
background). Strictly front view, flat, no perspective, no tilt.

The first reference image is ONLY for the art style, the painting technique and the colour palette: soft painted,
warm, weathered, calm flat areas, no black ink outlines. The second reference image is ONLY for the leather: use
exactly the same dark brown leather, stitching and brass. Do not copy their shapes. Simple, calm, not over-detailed.

Piece 1: a round medallion, the badge where the picture of the bag will sit. An outer ring of old dark wood with a
thin brass band, around a recessed round centre of dark leather. The centre is completely empty and evenly lit.

Piece 2: a wide name plate, a long horizontal strip of the same dark leather with a single row of stitching along
the edge and rounded ends, with a small brass rivet at each end. Completely empty in the middle.

Piece 3: a small round key badge, a disc of dark leather with a polished brass rim, like a button sewn onto a bag.
Empty, no letter.

Piece 4: a small horizontal oval counter badge, dark leather with a thin brass rim, a little wider than tall.
Empty, no number.

No text, no letters, no numbers, no items, no icons. Clean game-asset sprites, only these four pieces on white.
```

Waar je op let:
- Het kopje (stuk 1) moet groot genoeg zijn voor een tasplaatje; het midden egaal en donker.
- Stuk 3 en 4 zijn klein in het spel (zo'n 26 tot 30 pixels hoog): eenvoud gaat boven detail.
- Hetzelfde leer en messing als vel 1. Klopt dat niet, probeer het opnieuw met vel 1 als enige referentie naast
  vel1.png.

## Wat niet in Grok hoeft (dat doet de code)

- De knoppen (Equip, Drop, Close), het uitlegkader en het lettertype: die komen van de winkel (`knop.png`, Bree
  Serif), want die zijn al goed.
- De gloed voor zeldzaamheid (blauw, goud) en het groene stipje voor "nieuw": dat kleurt de code over het
  geselecteerde vakje.
- Het oprekken van het paneel per tas, de aantallen en de letters Q, R en T.

## Wat je aan het eind aan Tom geeft

Per vel dat Tom goedkeurt:
- de **link naar de Grok-pagina** van het beeld; Tom downloadt het zelf in volle kwaliteit;
- de **Grok-ID voluit** (36 tekens, zoals `be79e5a0-4d81-4ddc-aacf-fee22078caa2`, nooit alleen de eerste 8);
- de prompt zoals hij gebruikt is, als die afweek van hierboven.

Tom zet het beeld daarna in de repo in `design/tas_ui/bron/`, met de Grok-ID in de bestandsnaam
(`vel1_<grok-id>.png`, `vel2_<grok-id>.png`). Claude Code knipt de stukken uit, maakt van het paneel een 9-slice,
logt het in `notities/licentielog.md` en bouwt de mock-up opnieuw met de echte onderdelen, voordat er iets in het spel
komt.
