# De spion

Ontwerp, nog niet gebouwd. De animaties maakt de opdrachtgever zelf en zet hij in `enemies/spion/`; daarna codeert
een nieuwe chat hem, eerst in de sandbox (regel 2), dan in The Raid.

## Het idee

Een makkelijke vijand (een klap dood) die de spelers dwingt te kiezen waar ze staan. Op The Raid vecht je bij de
poort met je gezicht naar buiten; de spion komt van binnenuit. Solo moet je de poort even laten liggen om terug te
rennen, in Co-op moet iemand "binnen" spelen. Het gaat niet om vechten maar om aandacht.

## Vermomd

- Een tot drie spionnen lopen wisselend rond in het dorp, in "vriendelijke" vorm, met eigen animaties: idle, lopen,
  groeten, een dadel aanbieden.
- **Een vermomde spion is niet te raken en niet te doden.** De spelers weten dat ze er zijn en dat ze zo iets gaan
  doen: dat is de dreiging, en de lol. Zijn uiterlijk verraadt hem al, dus verstoppen tussen echte dorpelingen heeft
  geen zin (echte dorpelingen ertussen misschien later, nu niet).
- E bij een vermomde spion geeft een korte reactie in tekst, in het Engels (bijvoorbeeld "A date, friend?",
  "Peace be with you."). Welke regel: uit een knikkerzak (regel 16).

## Actief

- Wanneer ze toeslaan terwijl de poort nog heel is: per ronde uit een knikkerzak (dubbele zak, het is een verrassing
  van de wereld). Hoeveel tegelijk: simpel, genoeg voor een reden om terug te gaan; in een heel ver level (hoge ronde)
  meer tegelijk.
- Melding: "Spies have infiltrated the village!", en het doel op het kaartje linksboven (`mpTkRaid`).
- Optioneel een omslag-animatie (mantel af, mes tevoorschijn); zonder die animatie eerst een flits en een geluid.
- Hij sluipt naar een doel, de keuze uit een knikkerzak:
  - **de poort, van binnenuit**;
  - **de deur van het dorpshoofd** (`raidHuis`). Dat is een flinke loop voor de spelers, dus die spion start verder
    van de deur (aan de poortkant van het dorp) en zijn sabotage loopt daar trager, zodat er tijd is om terug te lopen;
  - **de kalebas op het altaar** van de tempel (`tkal`): hij pakt hem en rent weg; ontsnapt hij, dan is de kalebas weg
    ("The spies escaped with your valuables!").

## Saboteren

- Bij de poort of de deur blijft hij staan en saboteert: een mooie gele balk boven hem met **Sabotaging**. Dat is de
  kans voor de spelers. De saboteerlus beweegt (regel 19).
- Is de balk vol, dan gaat er een leven van het doel af en begint hij opnieuw.

## Vechten

- Staat een speler binnen een afstand X en is hij te bereiken (zelfde hoogte, niet aan de andere kant van de poort,
  niet op een dak; zie `banZelfdeHoogte`), dan laat de spion zijn doel los en valt hij de speler aan. Melee, hij
  springt niet.
- Is de poort kapot en zijn er vijanden in het dorp, dan worden alle spionnen actief, ook de vermomde, en vechten ze mee.
- Een klap is dood.

## Instellingen

- Aan of uit per level (een veld, bijvoorbeeld `spionnen`), zodat hij ook in andere levels kan; daar kan hij plots
  tevoorschijn komen uit een deurgat, gordijn, kooi of ton (plek uit een dubbele knikkerzak).
- Instelbaar in de lobby van Co-op Survival.

## Animaties (van de opdrachtgever)

In `enemies/spion/`, een map per set, genummerde PNG's met dezelfde canvasmaat, voeten op dezelfde hoogte, dezelfde
kijkrichting; de Grok-originelen in `enemies/spion/bron/` (regel 18).

- Vermomd: idle, lopen, groeten, dadel.
- Actief: sluipen of rennen, saboteren (lus), aanval, geraakt, dood.
- Optioneel: de omslag van vriendelijk naar vijand.

De opdrachtgever liet deze drie aan Claude (en past ze aan als ze niet bevallen):

- **Hoogte**: even groot als de dorpelingen, net iets kleiner dan Amir (0,95 Amir), zodat hij in het dorp opgaat
  maar niet groter oogt dan een bandiet.
- **Palet**: zijn eigen kleuren uit de animaties, niet door een kleurscript. Zijn uiterlijk mag hem verraden, dat is
  de bedoeling; hij hoort niet in het bandietpalet, want vermomd is hij geen bandiet.
- **Het raakframe**: het frame waarop zijn arm of mes het verst naar voren staat, gemeten op de frames zelf; daarna
  op gevoel bijstellen in de sandbox.

## Later

Wat hij nog meer kan: een fakkel uitblazen (een stuk dorp donker), de poort van binnen openzetten (een golf extra
van buiten), een hoorn blazen als je hem mist (zoals de kruisboogbandiet).
