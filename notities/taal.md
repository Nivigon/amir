# De taal van de menu's (`TAAL`)

Op verzoek van Tom (24-12-2026). De speler kiest **English** (standaard) of **Nederlands** op het rolscherm (`#roltaal`)
en in Settings (`#taalrij`, Language / Taal). Bij Nederlands staat er een waarschuwing dat niet alles vertaald is. De keuze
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

## Wat Engels blijft

Namen (Survival, Co-op, Rites of the Hunt, levels, maps, vijanden, items, talenten), gesprekken, tips en de uitleg bij items
en speeropties. De Maker, de sandbox en de afstelpanelen van de designer staan los van de keuze en blijven zoals ze zijn.
Een deel van de meldingen in het spel zelf (`flashHint`) is nog Nederlands, ook als de speler Engels kiest.
