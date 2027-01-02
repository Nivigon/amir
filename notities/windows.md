# Het Windows-programma

Wat dit is: Amir als programma voor spelers, op weg naar Steam (wens van Tom, 2-1-2027). Hetzelfde spel, zonder alles van de designer.

## Wat erin zit

- Wel: de Tutorial met Practice your skills en The Back Streets, Survival alleen, en Co-op, met Kofara, The Broken Tower, Ishmul, The Raid en Random map.
- Niet: de designer (rol, wachtwoordvak, schuifjes), Test Lab, Level Editor, Campaign, King's Arena, The Gates, Duel, Co-op Episode,
  The Caravan, The Heist, de Arena en Five Lives. Is een map af, zet hem dan in `SPELER_MAPS`.
- `SPELER` in `index.html` is waar als `<meta name="spelersversie">` er staat; de bouwstap zet die erin. In de HTML: `nietSpeler` en
  `alleenSpeler`. De rol `designer` bestaat dan niet (`tlogRol`). Het script is gelijk aan dat van de site (anders klopt `mpCode` niet en kan
  iemand in het programma niet samen spelen met iemand in de browser), dus de code van de testlevels zit er nog in, zonder weg ernaartoe.

## Hoe het werkt

- Electron (een eigen Chromium, vaste versie in `tools/windows_bouwen.py`), het spel staat op `app://amir`. `windows/main.js` is het venster,
  `windows/opslag.js` de bestanden, `windows/preload.js` de brug (`window.amirApp`: kijk, haal, herstart, sluit).
- Er zijn twee soorten. De gewone zip is klein (ongeveer 150 MB): de eerste start haalt het spel zelf (1,6 GB) van de site, met een balk
  (`windows/begin.html`, `Opslag.begin`). Breekt dat af, dan gaat hij de volgende keer verder. Met `--heel` zit alles erin (1,8 GB, voor Steam).
- Alle bestanden zitten in een groot bestand, `resources/spel/spel.bin`, met `lijst.json` ernaast: 36.000 losse plaatjes uitpakken duurt op
  Windows heel lang. Wat van de site komt gaat om dezelfde reden in een bestand, `spel/bij.bin` in de map van de speler. Meegenomen: de lijst van het spel (`offline-assets.json`) zonder `ALLEEN_TEST`, met de bijgesneden sprites.
- De eerste keer mag hooguit 2% ontbreken (`GENOEG`), bijvoorbeeld als de site net iets nieuwer is dan de zip; een update moet helemaal kloppen.
- Ontbreekt er toch een bestand, dan haalt hij het van de site (`vangnet`). De test zet dat uit en meldt het als FOUT.
- De voortgang staat op de computer van de speler (`%APPDATA%/Amir Sun and Bone`), los van die in de browser.
  Die map heet naar `productName` in `windows/package.json`. Verander die naam en het adres `app://amir` dus nooit: dan raakt iedereen zijn voortgang en eigen toetsen kwijt.

## Bijwerken

- De site krijgt bij elke uitrol `app/index.html` en `app/lijst.json` (`site_app`). Het programma vergelijkt die met wat het heeft en zegt het als
  er iets nieuws is. De speler drukt op Update now: alleen wat anders is komt binnen, elk bestand wordt op zijn hash nagekeken, en pas als
  alles er is telt de nieuwe versie. Breekt het af, dan blijft de oude werken.
- Dus wat op `main` komt, krijgt iedereen met het programma ook aangeboden. Alleen een nieuwe Electron of een wijziging in `windows/` vraagt
  een nieuwe download van het hele programma. Op Steam doet Steam het bijwerken zelf.

## De downloadlink

https://amir.esthaan.workers.dev/windows (`windows.html`). Bij elke uitrol maakt `site_zip` de kleine zip en legt hem in delen van 24 MB onder
`app/` (Cloudflare staat 25 MiB per bestand toe); de pagina plakt ze aan elkaar en kijkt de hash na. Valt binnen het plan, dus geen extra
kosten. Lukt het bouwen van de zip niet, dan gaat de site toch online, met `LET OP` in het bouwlog en zonder download.

## Bouwen en testen

```
python3 tools/gen-offline-manifest.py            de bijgesneden sprites en de lijst (zet offline-assets.json daarna terug met git checkout)
python3 tools/windows_bouwen.py                  .windows/Amir/ en .windows/Amir-Windows.zip, de kleine (nodig: Pillow, en npm i resedit)
python3 tools/windows_bouwen.py --heel           met het hele spel erin; --pak MAP maakt alleen het pak voor de test (--klein: het kleine)
xvfb-run node tools/windows_test.js PAK menu     ook: begin, levels, survival, update, coop, coopweb
```

`.github/workflows/windows.yml` bouwt hem bij een push op `claude/windows-programma` en start hem op een echte Windows-computer.

De taak `site` daarin haalt de zip van de echte downloadpagina, pakt hem uit en speelt hem: draai hem na een uitrol die `windows/` raakt.

Nog niet: een handtekening onder het programma (Windows waarschuwt daarom bij de eerste keer openen) en een versie voor Linux (de code draait er al
wel op, de tests gebruiken dat).
