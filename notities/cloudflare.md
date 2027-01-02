# Het spel bij Cloudflare

Wat dit is: hoe het spel van GitHub Pages naar Cloudflare gaat (besluit van Tom, 2-1-2027). Stand: proef, GitHub Pages is nog de echte site.

- **Waarom**: de repo moet privé kunnen, en GitHub Pages mag hooguit 1 GB zijn; de site was 3,9 GB.
- **Hoe**: Workers Static Assets op het betaalde plan ($5 per maand): hooguit 100.000 bestanden en 25 MiB per bestand.
  `wrangler.jsonc` laat `tools/site_bouwen.py` eerst `.site/` maken; alleen die map gaat online.
- **Wat erin komt**: `offline-assets.json`, de `SHELL` uit `sw.js`, en `EXTRA` en `EXTRA_PATROON` in het script. Bronnen, notities en
  tools dus niet. Vraagt het spel een bestand dat daar niet in staat, dan is het online een 404.
- **Nog te doen voor de overstap**: de lijst onder Updates (`toonUpdates`) leest GitHub en werkt niet bij een privé repo; de voortgang
  staat in `localStorage` en hoort bij het adres, dus die moet mee vanaf de oude link; en de oude link moet blijven doorsturen.
- **Volgorde**: de repo pas op privé als het nieuwe adres en het doorsturen werken, want dan stopt GitHub Pages.
