# Het spel bij Cloudflare

Wat dit is: hoe het spel van GitHub Pages naar Cloudflare gaat (besluit van Tom, 2-1-2027). Het spel staat op https://amir.esthaan.workers.dev.
Wat op `main` komt, gaat vanzelf live in 3 tot 4 minuten (te volgen als check "Workers Builds: amir" op de commit). GitHub Pages is uit.

- **Waarom**: de repo moet privé kunnen, en GitHub Pages mag hooguit 1 GB zijn; de site was 3,9 GB.
- **Hoe**: Workers Static Assets op het betaalde plan ($5 per maand): hooguit 100.000 bestanden en 25 MiB per bestand.
  `wrangler.jsonc` laat `tools/site_bouwen.py` eerst `.site/` maken; alleen die map gaat online.
- **Wat erin komt**: `offline-assets.json`, de `SHELL` uit `sw.js`, en `EXTRA` en `EXTRA_PATROON` in het script. Bronnen, notities en
  tools dus niet. Vraagt het spel een bestand dat daar niet in staat, dan is het online een 404.
- **Bijgesneden sprites** (`notities/snijden.md`): `snij/` staat niet in de repo. De bouwstap haalt de sneden van de vorige uitrol op
  (`haal_snij`, zelfde `gen-snij.py` en hash) en maakt alleen de rest; de volle plaatjes gaan mee als terugval.
- **Duur** (2-1-2027): de allereerste keer 6 minuten, daarna ruim 2 zonder sneden; 6 als alle sneden opnieuw moeten. In het plan zitten
  6.000 bouwminuten per maand.
- **/index.html**: Cloudflare stuurt dat door naar `/`. De service worker moet zo'n antwoord eerst schoonmaken (`zonderOmweg` in `sw.js`),
  anders weigert de browser de pagina.
- **Versie en Updates**: Cloudflare stuurt geen Last-Modified mee. `zet_versie` in het script zet de tijd in `<meta name="versie">` en
  schrijft `versie.json` met die tijd en de laatste updates (uit de commits van main). Het spel leest dat als `VERSIE_META` er is, en
  anders GitHub zoals eerst. Zo werkt de lijst ook bij een privé repo.
- **Voortgang meenemen**: die staat in `localStorage` en hoort bij het adres. `tools/oude-link/index.html` komt op het oude adres, pakt alle
  sleutels die met `amir` beginnen in de hash en stuurt naar `verhuis.html` op het nieuwe adres. Die neemt ze een keer over (`amir.verhuisd`)
  en alleen als je van nivigon.github.io komt.
- **Instelling bij Cloudflare**: Workers & Pages, amir, Settings, Builds: productiebranch is `main`, voorbeeldversies van andere branches staan uit.
- **De oude link**: nivigon.github.io/amir/ komt uit de openbare repo Nivigon/nivigon.github.io, map `amir/`. Daar staat alleen `tools/oude-link/index.html`
  in (ook als `amir-king-of-africa.html`). Verandert het adres van het spel, pas dan `NIEUW` in die pagina aan, en `ADRES` in `tools/site_bouwen.py`.
- **Terug**: repo openbaar maken, in die andere repo de map `amir/` weghalen en hier Pages weer aanzetten (branch main, map /).
- **app/**: `app/index.html` (de spelersversie) en `app/lijst.json`, voor de knop Update in het Windows-programma (`notities/windows.md`);
  ook de zip van dat programma in delen (`zip.json`), voor de downloadpagina `windows.html`.
