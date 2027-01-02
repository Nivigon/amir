# De taal van de menu's en de tips (`TAAL`)

Op verzoek van Tom (24-12-2026). De speler kiest **English** (standaard) of **Nederlands** op het rolscherm (`#roltaal`)
en in Settings, Game (`#taalrij`, Language / Taal). Bij Nederlands staat er een waarschuwing dat niet alles vertaald is. De keuze
staat in `localStorage` (`amir.taal`), geldt meteen zonder herladen en alleen op dit apparaat: in Multiplayer ziet ieder
zijn eigen taal.

## Hoe het werkt

- De bron is altijd Engels, in de HTML en in de code. De Nederlandse tekst staat in `TAAL_NL` (de hele tekst als sleutel) of
  in `TAAL_PATROON` (met een getal of naam erin). Staat iets er niet in, dan blijft het Engels.
- Op Nederlands loopt `taalNode` de schermen uit `TAAL_WORTELS` na en houdt een `MutationObserver` bij wat de code later
  neerzet. Op Engels draait er niets.
- `TAAL_NIET` zijn de plekken waar nooit vertaald wordt: namen van spelers, levels en items. Een speler die Ready heet
  blijft dus Ready.
- Zinnen die uit stukjes bestaan (de versie, Updates, het offline opslaan, het laadscherm) gaan met `tn(engels, nederlands)`.
  Wie dat gebruikt en bij het wisselen moet meeveranderen luistert naar het event `amir-taal`.
- Een samenvatting in de lobby wordt per stuk tussen de punten vertaald (`TAAL_PUNT`).

## Een knop erbij

Schrijf hem in het Engels en zet een regel in `TAAL_NL`. Een scherm dat pas later gebouwd wordt meld je aan met
`taalWortel(el)`. Let op: een sleutel geldt overal, dus een woord met twee betekenissen (Back is terug, maar ook je rug)
vraagt een andere Engelse tekst of een plek in `TAAL_NIET`. Lees nooit de tekst van een vertaalde knop terug in de code.

## Tips en teksten in het spel

Sinds 28-12-2026 zijn ook de tips voor beginners Nederlands (Tom), langs dezelfde weg: een regel in `TAAL_NL`. Vertaald zijn
The Back Streets (laadscherm, tips, banners, het paneel, de cadeaus, de speerpunten), de les met The First Knot, de tekstwolk
van de gids in The First Hunt, The Spear en The Blind Strike, en de kaarten, het menu en de ondertitels van Mchanga in The Snake Pit.

- Tekst in de HTML gaat vanzelf (`TAAL_WORTELS`; `#wijkui` en `#hint` horen daarbij).
- Tekst op het canvas, of tekst die de code elk beeld vergelijkt (banner, stand), gaat door **`tz(tekst)`** op de plek waar hij getekend
  wordt. De variabele zelf blijft Engels: vergelijkingen blijven kloppen, een banner gaat in het Engels over de lijn en ieder
  leest zijn eigen taal, en wisselen werkt meteen.
- `[V]` en andere toetsen staan ook in de Nederlandse regel, tussen dezelfde haken. Vertaal een zin met een toets altijd in zijn
  geheel, dus voor hij in stukjes wordt geknipt (zoals `wijkLaadKaart`). `kbd` staat in `TAAL_NIET`.
- Een getal of naam in de zin: een regel in `TAAL_PATROON` (zoals "Blocks 3% of all hits").
- De intro op het laadscherm is een zin: de `regels` van een straat met een spatie ertussen. Dat geheel is de sleutel.
- De stem van de gids blijft Engels; zijn wolk is dan de Nederlandse ondertitel.
- Wijzig je een Engelse tip, wijzig dan ook de sleutel. `node tools/taal_test.js` meldt wat nog Engels is of buiten zijn vak loopt.

**The Snake Pit** (de arenameester, `AM_LES`, `AM.tekst`) gaat helemaal door `tz`: zijn regels, de keuzes, de banners, de ondertitel en de
kaarten van de dieren (`dierKaartVul`). Een nieuwe regel of een nieuwe kaart in `AM_LES.kaarten` heeft dus alleen vertalingen in
`TAAL_NL` nodig; de sleutel van een kop is de hele kop met de toetsen, zoals `'Roll through it [V]'`. De volgorde op een kaart staat op een plek,
de regels in `doe`; het Nederlands volgt vanzelf. `(new)`, "Beast 1 of 4" en zulke stukjes staan in `TAAL_PATROON`. Zijn venster toont hooguit
vier regels; `taal_test.js` meet dat na, en ook of elke kaart op een laag scherm past.

## Wat Engels blijft

Namen (Survival, Co-op, Rites of the Hunt, levels, maps, vijanden, items, talenten), stemmen, gesprekken, tips in andere levels, en
de uitleg bij de andere items en speeropties. De Maker, de sandbox en de afstelpanelen van de designer staan los van de keuze en blijven zoals ze zijn.
Een deel van de meldingen in het spel zelf (`flashHint`) is nog Nederlands, ook als de speler Engels kiest.
