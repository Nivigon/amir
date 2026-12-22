# De Caravan Pack: de vijfde tas (12 plekken), overdracht voor de bouw

Status (22-12-2026): **het ontwerp is goedgekeurd, de plaatjes staan klaar, er is nog niets in het spel gebouwd.**

## Eerst sparren met Tom, dan pas bouwen

Tom wil dit eerst met je bespreken. **Bouw niets voordat hij over deze punten heeft besloten**, en vul ze niet zelf in.
Leg hem per punt kort de keuzes voor, een punt tegelijk.

1. **Zeldzaamheid (rarity).** Tom: elke nieuwe tas is steeds een stapje zeldzamer; deze is nog niet episch. Wat er nu is:
   ZELD kent `rare` (blauw, het amulet) en `epic` (paars, Kovu), en geen enkele tas heeft een `zeld`, ook het Hunter's
   Pack niet. Vragen: krijgt deze tas `rare`? Krijgt het Hunter's Pack dan een lagere trap (bijvoorbeeld een nieuwe
   groene `uncommon`), of blijft dat zonder rand? En er moet ruimte blijven voor zeldzamere tassen hierna.
2. **Drop rate.** Het Hunter's Pack nu (`TASDROP`): de kar van The Heist 2 op 15 per speler, de baaskist 1 op 15, een
   menselijke vijand 1 op 250, hooguit een pack per ronde voor het team. Een los idee van Claude, geen besluit:
   dezelfde plekken met ongeveer de helft van de kans. Kansen gaan met een knikkerzak (regel 16).
3. **Waar en wanneer hij valt.** Dezelfde bronnen, of juist een eigen plek? Mag hij vallen als je het Hunter's Pack nog
   niet hebt? Telt hij mee in "een per ronde voor het team", of heeft hij een eigen telling?
4. **De naam en de tekst.** "Caravan Pack" is een werktitel van Claude, Tom heeft hem nog niet bevestigd. Er is nog geen
   tekst. "The best bag there is. Not for sale." van het Hunter's Pack klopt straks niet meer en moet ook anders.
5. **Wat er gebeurt met een tas die je al hebt.** Vind je een Hunter's Pack terwijl je deze draagt: laten liggen, goud?

## Wat Tom al besloot (22-12-2026)

- 12 plekken (2 meer dan het Hunter's Pack), in **3 rijen van 4**.
- De blauwe tas met bruine flap en benen knevel. De hyenatas en de groene van hetzelfde vel niet.
- Een plat blauw doek achter de tas viel af: de inventory van het Hunter's Pack was mooier, en de bruine flap moest terugkomen.
- Gekozen: een blauwe rol met de bruine flap eroverheen **en** een eigen blauwe open tas, in de gedempte kleur.
  Dit wijkt af van "een bruine basistas voor alle tassen"; voor de andere vier blijft dat zo.

## De plaatjes

| bestand | wat | Grok |
| --- | --- | --- |
| `items/tassen/caravan_pack.png` | het plaatje (hoogte 256) | https://grok.com/imagine/post/49772fee-9a59-4b4a-94b4-fc6c79769f7a (de linker tas) |
| `design/tas_ui/laag_caravan_pack.png` | de rol met de flap | https://grok.com/imagine/post/d2cd5e61-17a8-4ca0-8af4-7ef8432b145c |
| `design/tas_ui/basis_caravan_pack.png` | de blauwe open tas | https://grok.com/imagine/post/591834a8-8afa-4fb2-a779-6a1ffab67729 (edit van `tas_basis`) |

De bronnen staan in de `bron/`-mappen. Opnieuw uitknippen: `python3 tools/tassen_bak.py` en `python3 tools/tas_ui_bak.py`;
de rustige kleur zit in `demp()` van dat laatste script. Zo moet het eruitzien: `voorbeelden/5_caravan_pack.jpg` (1920 x
1080, in het echte tasscherm gemaakt met de waarden hieronder).

## Bouwen (na het gesprek)

De regel voor `TASSEN`:

```js
{ naam: 'Caravan Pack', plekken: 12, prijs: null, img: 'items/tassen/caravan_pack.png', tekst: /* met Tom */ '',
  ui: { laag: 'design/tas_ui/laag_caravan_pack.png', basis: 'design/tas_ui/basis_caravan_pack.png', voor: true,
        breed: 4, w: 445, lw: 1.05, top: -0.158, x: 0 } }
```

- **`basis` en `voor` zijn nieuw**, `invTasToon` kent ze nog niet. `basis`: het beeld van `.invbasis` (nu vast
  `tas_basis.png` in de HTML), zonder `basis` terug naar `tas_basis.png`. `voor`: de laag ligt voor de basistas in plaats van
  erachter (`#invlaag` z-index 1, `.invklep` z-index 2), zodat de knevel over de klep hangt. Bij de andere tassen weer uit.
- **De hoogte gaat vanzelf**: `invTasToon` maakt de tas hoger voor de derde rij.
- **Auto-run (`#invui.loop`): de rol valt nu bovenaan zo'n 16 px buiten beeld** (gezien op 1920 x 1080). De `margin-top` van 12 px
  is te krap voor een laag die uitsteekt; geef daar ongeveer 20 px meer, of reken met `--lmarge`.
- **De code neemt op veel plekken aan dat de laatste tas het Hunter's Pack is** (`TASSEN[TASSEN.length - 1]`). Een vijfde
  regel toevoegen maakt van elke gevonden Hunter's Pack een Caravan Pack. Loop na: `buitIcoon`, `tasKanVinden`, `tasEquip`,
  `INV_DING.tas`, `drawLosTassen`, `tasGevonden`, `buit_tas`, `losTassen`, `tasNodig`, `tasHeb` en de teksten "You already carry a
  Hunter's Pack". Een gevonden tas moet onthouden welke hij is, ook in de berichten tussen host en gast.
- `TAS.winkel` blijft 3: ook deze tas is niet te koop.
- **Sandbox**: een knop "Caravan Pack (12)" in de rij Tas (`.sbtas`), en Pack gevonden en Pack op de grond ook voor deze.
- **Tests**: `tools/tassen_test.js` (`verwacht` krijgt `[12, 4]`, en de lus gaat nu tot 5) en `tools/mptest.js --tassen --spelers 2`.
- Daarna `python3 tools/gen-offline-manifest.py`, en `notities/tassen.md`, `README.md` en `notities/index.md` bijwerken.

## Al nagemeten

Met tijdelijke waarden in het echte spel, op 1024x768, 1280x720, 1366x768, 1536x702, 1920x1080 en 2560x1080, met 12 en met 15
vakjes (4 rijen, als de bijl of een briefje erbij komt): niets overlapt en alles blijft in beeld. Nog niet bekeken: het
tasscherm met deze tas in Co-op en het zwevende kaartje bij de onderste rij.
