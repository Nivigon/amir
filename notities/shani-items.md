# De spullen van Bibi Shani (kalebassen en tegengif)

Status (19-12-2026): de plaatjes staan klaar in `items/shani/`, ingebouwd is nog niets. Wat hieronder bij **voorstel**
staat is een idee van Claude; Tom beslist samen met Claude Code bij het inbouwen. Shani zelf (frames, plekken): zie
`notities/shani.md` (branch `claude/shani-mvp`). Ontwerp en quest: `claude/kruidenvrouw_ontwerp.md` in het project.

## Wat Tom wil (19-12-2026)

- Twee betere kalebassen dan de gewone (`items/potions/hppotion.png`): een **betere** en een **veel betere**.
  **Alleen te gebruiken tussen de rondes in**, niet tijdens een gevecht.
- Een apart **tegengif** in een kalebas die de code **omkleurt naar het gif** waar hij tegen is. Neem je hem in, dan krijg
  je een buff: **x rondes immuun** voor die soort (de quest zegt 5 rondes, `claude/kruidenvrouw_ontwerp.md`).
- Plaatjes als icoon, maar ook bruikbaar in het spel (in de wereld, in de tas, in een itemslot).
- Tom vond alle zes de ontwerpen "top"; de derde kalebas en de extra tegengif-vormen zijn reserve of voor later.

## De bestanden

Alles is te maken met `python3 tools/shani_items.py` (knipt de Grok-vellen uit `items/shani/bron/`, haalt het wit weg,
zet alles op hoogte 300 zoals `hppotion.png`, maakt de maskers en de voorbeelden).

| bestand | wat | Grok |
| --- | --- | --- |
| `kalebas_beter.png` | donker gepoetst bruin, extra rood-witte kralen | `4ea3b44d-fc28-4c15-97e7-03c0044ae07b` (links) |
| `kalebas_veel_beter.png` | diep rood, messing ringen en noppen, kauri en rood kwastje | idem (midden) |
| `kalebas_legendarisch.png` | bijna zwart, amber gloeiende lijnen, messing dop, kraag van kauri's | idem (rechts) |
| `tegengif_kantine.png` | ronde veldfles met een verfband en gesmolten was om de hals | `38c48d76-937a-4fab-b9b8-bef77161f912` (links) |
| `tegengif_dubbel.png` | dubbele kalebas met een gekerfde slang, onderste bol in doek | idem (midden) |
| `tegengif_dubbel_schorpioen.png` | dezelfde dubbele kalebas, met een gekerfde schorpioen in plaats van de slang: deze gebruik je voor het schorpioen-tegengif (Tom, 19-12-2026: een slang op het schorpioengif is raar) | `c07ccfb6-c1ea-4961-881d-544f340fe394` (edit van het vel, alleen de middelste) |
| `tegengif_flacon.png` | slanke flacon met een band en een slangentand aan het koord | idem (rechts) |
| `tegengif_*_masker.png` | wit = het grijze vlak dat de code omkleurt | |
| `voorbeelden/tegengif_<vorm>_<gif>.png` | voorgekleurd: `schorpioen`, `zwarte_slang`, `blauwe_slang`, `fosfor`; `tegengif_dubbel_schorpioen.png` is de schorpioenvorm (er is geen dubbele met slang in schorpioenkleur) | |

Grok-pagina's: https://grok.com/imagine/post/4ea3b44d-fc28-4c15-97e7-03c0044ae07b en
https://grok.com/imagine/post/38c48d76-937a-4fab-b9b8-bef77161f912 en de schorpioen-edit
https://grok.com/imagine/post/c07ccfb6-c1ea-4961-881d-544f340fe394 (gemaakt met `hppotion.png` op wit als referentie).

Let op de stijl: de drie kalebassen zijn iets realistischer geschilderd dan `hppotion.png` (minder dikke lijnen). Op
spelgrootte (de HUD toont 28 px hoog, in de wereld 0,40 x Amir) valt dat weinig op; vindt Tom het toch te veel, dan een
edit in Grok met `hppotion.png` als tweede beeld.

## Voorstel: welke voor wat

- **Betere kalebas** = `kalebas_beter.png`. **Veel betere** = `kalebas_veel_beter.png` (rood leest meteen als "meer
  leven"). `kalebas_legendarisch.png` bewaren voor later (een beloning, de zeldzame slang, of Kivuli).
- **Tegengif**: twee soorten uit een vorm-taal, zodat je in de tas meteen ziet welke de sterke is.
  - `tegengif_kantine.png` = het **goedkope middeltje van 1 ronde** dat Shani af en toe verkoopt (schorpioen, zwarte
    slang, blauwe slang, fosfor).
  - `tegengif_dubbel.png` = het **quest-tegengif van 5 rondes** (gratis, na de zeldzame slang en de eigen kills). De
    gekerfde slang maakt hem bijzonder; voor de schorpioen de variant met de gekerfde schorpioen
    (`tegengif_dubbel_schorpioen.png`). Het dier op de kalebas hoort dus altijd bij het gif.
  - `tegengif_flacon.png` = reserve.

## Voorstel: hoe ze werken

**Tussen de rondes.** Er is al een rust tussen rondes (`sbgatesrust`, de poorten gaan dicht, de winkel). Laat de
nieuwe kalebassen alleen drinken als er geen vijand meer leeft en de ronde voorbij is (een `tussenRonde()`-check),
anders is de knop dof met de tekst "Only between rounds". Buiten Survival (een gewoon level): na een gebied waar alles
dood is, of gewoon niet te kopen.

**Wat ze doen** (de gewone geeft 1 leven, `HPPOTION_HEAL`):

| | voorstel | prijs (gewone kalebas is 5) |
| --- | --- | --- |
| betere | 2 levens terug | 12 |
| veel betere | helemaal vol, en de volgende ronde 1 leven boven je maximum (een gouden hartje dat als eerste weg gaat) | 25 |

Een kalebas aan een teamgenoot geven (Toms idee van 17-12) past hier goed: E bij een teamgenoot tussen de rondes.

**Het tegengif.** Innemen kan altijd (ook tijdens een ronde), het is een buff:

- `IMMUUN[soort] = rondes` (soorten: `schorpioen`, `zwarte_slang`, `blauwe_slang`, `fosfor`); het middeltje zet 1,
  het quest-tegengif 5. Elke nieuwe ronde telt het af.
- Immuun betekent: die soort kan Amir niet raken (de aanval gaat door hem heen, geen schade, geen gif).
- **In de HUD** een klein icoontje van het gekleurde flesje met het aantal rondes erbij, naast de levens.
- **Op Amir** heel subtiel: een zacht randje in de gifkleur als die soort aanvalt en het afketst, zodat je ziet dat
  het werkt.
- Gaat in de tas of een itemslot (R/T) zoals het gif van Duka (`islotLijst`).

## Omkleuren in de code

Twee manieren; de eerste is het eenvoudigst.

1. **Voorgekleurd**: laad `items/shani/voorbeelden/tegengif_<vorm>_<gif>.png`. Klaar.
2. **Met het masker** (voor een nieuwe kleur, bijvoorbeeld de zeldzame slang): een keer bij het laden bakken op een
   canvas.

```js
// kleur = gifkleur x (helderheid / gemiddelde helderheid van het grijze vlak), alleen waar het masker wit is
function tegengifBak(img, masker, rgb) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height);
  const m = document.createElement('canvas').getContext('2d');
  m.canvas.width = c.width; m.canvas.height = c.height; m.drawImage(masker, 0, 0);
  const md = m.getImageData(0, 0, c.width, c.height).data;
  let som = 0, n = 0;
  for (let i = 0; i < md.length; i += 4) if (md[i] > 128) { som += (d.data[i] + d.data[i+1] + d.data[i+2]) / 3; n++; }
  const gem = som / Math.max(1, n);
  for (let i = 0; i < md.length; i += 4) {
    const w = md[i] / 255; if (!w) continue;
    const l = (d.data[i] + d.data[i+1] + d.data[i+2]) / 3 / gem;
    for (let k = 0; k < 3; k++) d.data[i+k] = d.data[i+k] * (1 - w) + Math.min(255, rgb[k] * l) * w;
  }
  x.putImageData(d, 0, 0); return c;
}
```

**Kleuren: niet te fel, passend bij de slang** (Tom, 19-12-2026). Het tegengif moet niet schreeuwen, maar
gedempt zijn en meteen doen denken aan het beest dat je ermee bestrijdt. De kleuren in `tools/shani_items.py` zijn
daarom afgeleid van de sprites zelf (de meest voorkomende kleur van het lijf, iets gedempt):

| gif | kleur (RGB) | afgeleid van |
| --- | --- | --- |
| schorpioen | `[170,140,98]` stoffig zandbruin | `enemies/schorpioen1/` |
| zwarte slang (Nightfang) | `[96,86,78]` roetgrijs | `enemies/slang2_roet/` |
| blauwe slang (Moonwind Viper) | `[104,172,156]` gedempt turkoois | `enemies/slang1_knock/` |
| fosfor (Stoneglow) | `[112,150,52]` mosgroen | `enemies/slang_kop/fosfor/` |

Beoordeel ze in het spel, op spelgrootte en in de HUD, naast de slang zelf; niet los op wit. Vallen ze weg of zijn ze
toch te fel, pas dan alleen deze tabel en `GIFKLEUR` aan en draai het script opnieuw. Een tweede kleur uit de slang
(de paarse vlekken van de Moonwind Viper, het geelgroene gloeien van de Stoneglow) kan later als accent (kralen,
koordje) als Tom dat wil. De zeldzame slang krijgt een eigen kleur zodra die slang een ontwerp heeft.

## Nog open (voor Tom)

- Klopt "betere = 2 levens, veel betere = vol plus een extra" en de prijzen?
- Verkoopt Shani ze, of ook Duka? (Ontwerp tot nu toe: de grote kalebas bij Shani als Kivuli er niet is.)
- Het 1-ronde-middeltje: zelfde knop en slot als het quest-tegengif, of alleen een andere vorm?
