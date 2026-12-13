# De WebGL-laag: effecten op de grafische kaart (03-12-2026)

Het traject: de effecten (en later misschien de hele tekenlaag) stap voor stap van Canvas 2D naar de grafische kaart.
Stap 1 is gebouwd als proef in de sandbox; stap 2 en 3 staan hieronder uitgeschreven. Een volgende chat kan beginnen met
"ga verder met stap 2 uit notities/webgl.md".

## Stap 1: de proef (gebouwd)

De aura (het groene vuur) en de groene rand van Kovu via WebGL in plaats van Canvas 2D. Alleen in de sandbox: knop
**Kovu: WebGL** (onder Speer en spullen, naast Kovu: tuning). Hij zet de stokken en Kovu aan; met **Glow on every enemy
(preview)** uit Kovu: tuning gloeit iedereen, dan vergelijk je oud en nieuw op dezelfde vijanden door de knop om te zetten.
Sinds 04-12-2026 de standaard overal waar Kovu komt, op verzoek van de opdrachtgever (levels, Co-op, de sandbox): `GLL.kovu`
staat aan en `glKovuAan()` eist alleen een werkende laag. Draait WebGL in software (SwiftShader, llvmpipe; `GLL.soft`, uit de
renderer bij `glStart`), dan blijft Kovu op Canvas 2D, want daar was WebGL trager. Vergelijken kan met de sandboxknop
**Kovu: WebGL** en in Test 104 met de knop **Graphics card (WebGL)** in de pauze onder **Kovu aura: tune** (`glKovuSchakel`);
die zet hem ook in software aan (`GLL.dwing`), om te meten.

### Hoe de laag in elkaar zit

Sectie `// ---- WebGL-laag: effecten op de grafische kaart ----` (vlak voor de Pathfinder Spear). Grep: `GLL`, `glStart`,
`glKlaar`, `glProg`, `glSprite`, `glDoel`, `glVraag`, `glBeurt`, `glNaar`, `GL_EFFECTEN`.

- **Een doek buiten de pagina, geen overlay.** De opdracht noemde een WebGL-canvas over het spelcanvas. Dat heb ik niet
  gedaan: dan moet het vuur onder de vijand, maar boven de achtergrond, en onder de voorgrond, de HUD en de vijanden die
  ervoor staan. Met een overlay lukt dat alleen door de vijand zelf (en alles erboven) ook in WebGL te tekenen. Nu rekent
  de laag op een eigen WebGL2-doek (`glDoek`, niet in de DOM) en zet hij het resultaat met de gewone `drawImage` van Canvas 2D
  op het spelcanvas, precies op het moment in de drawImage-wrapper waar de oude aura ging (`glNaar`). De volgorde klopt
  dan vanzelf, ook met `ctx.save`/`scale(-1, 1)` en de clip.
- **De beurt (`glBeurt`), een keer per beeld.** Elke keer dat het WebGL-doek verandert en daarna naar Canvas 2D gaat, moet
  de browser het overzetten; zonder kaart voor Canvas 2D is dat een volle terugleesactie (gemeten 3,4 ms voor 512x512),
  en zolang het doek niet verandert hergebruikt hij de kopie (40 keer tekenen: 3,8 ms). Dus: een effect vraagt tijdens het
  tekenen een stuk aan (`glVraag(effect, sleutel, vraag)`) en krijgt het stuk dat aan het begin van dit beeld voor die
  sleutel is uitgerekend. Bij de eerste aanvraag van een beeld rekent `glBeurt` alles van het vorige beeld uit, ingepakt in
  rijen op het doek (`GLL.maxDoek`). Een nieuwe sleutel (een nieuw animatieframe) heeft dus pas een beeld later een stuk;
  tot dan houdt de vijand zijn vorige stuk (`s.glVorig`, per plaatje dat hij tekent), net zoals de oude rand (`s.randVorig`).
  Werk dat alvast mag (voorbakken) gaat via `glVoorbak` ook in de beurt, nooit midden in het tekenen: dan maakt de browser
  het doek tussendoor leeg (`preserveDrawingBuffer: false`) en vielen randen weg.
- **Een effect** is `GL_EFFECTEN[naam] = { maat(vraag) -> [[w, h], ...], teken(vraag, vakken) }`: een vak per laag.
- **Gedeelde bouwstenen.** `glProg(naam, fragmentshader)` (een gedeelde vertexshader, `vUV` van 0 tot 1 met y omlaag),
  `glZet` (uniforms), `glTexBind`, `glSprite(img)` (een sprite als texture met mipmaps, een keer per plaatje, `GLL.texMax`
  met de langst niet gebruikte eruit, hooguit `GLL.uploadMax` per beeld), `glDataTex` (ruis, kleurverloop), `glDoel` en
  `glOp` (render-to-texture: een eigen texture om op te rekenen, rij 0 is de onderkant). Let op: `glDoel` bindt een
  texture, dus maak hem voor `glTexBind` (anders leest de shader zijn eigen doel: een feedback loop).
- **Terugval.** Geen WebGL2, een fout bij het bouwen van een shader, of `webglcontextlost`: `glKlaar()` is false en de
  wrapper neemt de oude weg (gebakken randen en vuur); bij `webglcontextrestored` bouwt de laag zich opnieuw op
  (`glVergeet` gooit alles weg). Getest met `WEBGL_lose_context` (`--verlies`).

### Kovu in WebGL

- **Per houding een keer** (een plaatje, uitsnede en maat, plus de vorm-getallen van `KOVU_AURA`; `glKovuHouding`):
  de brandstof (`GL_KOVU_BRAND_FS`: het silhouet op de maat van een cel vervaagd via een mip-niveau, en per kolom naar
  beneden uitgesmeerd zoals `kovuAuraBak`) en de rand (`GL_RAND_FS`: zoals de twee drop-shadows van `prooiRandBak`, een
  scherpe uit een mip-niveau en een zachte als gaussische vervaging met dertien monsters, het plaatje zelf eruit), elk
  in een eigen texture. Hooguit `GLL.houdingNieuw` (4) per beeld, `GLL.houdingMax` (240) bewaard. Met Kovu in de hand
  rekent hij ze alvast voor vijanden in de buurt (`glKovuVoorbak`, in plaats van `kovuVoorbak`).
- **Per beeld** in de beurt: het vuur uit de brandstof min de stromende ruis, ingekleurd met `KOVU_KLEUR`
  (`GL_KOVU_VUUR_FS`, drie monsters per pixel), en de rand gekopieerd (`GL_KOPIE_FS`). Het vuur stroomt dus op de volle
  beeldsnelheid (de oude weg ververst 12 tot 20 keer per seconde) en rekent op `GLL.pxVuur` (64) px per Amir in plaats van
  44 cellen, dus wat zachter.
- **Dezelfde getallen.** Alles komt uit `KOVU_AURA` en `KOVU_SNEL` (`randA`, `randRef`), dus Kovu: tuning en de drie
  schuifjes in de pauze werken meteen (een ander getal is een andere houding). De sterkte gaat via `globalAlpha` met
  `'lighter'`, zoals `auTeken`.
- **Let op de drop-shadow:** bij `filter: drop-shadow(...)` is de blur-lengte de standaarddeviatie zelf (niet de helft, zoals
  bij `shadowBlur`). Met de helft was de rand in WebGL te smal.

### Meten: `tools/kovu_webgl_meet.js`

Tien vijanden door elkaar (bandiet, schildbandiet, kooiman, hyena) tegelijk om Amir heen in de sandbox; per poging verse
voorraden (de opstartpiek telt mee), Kovu ontwaakt, en dan per beeld de tijd in de lus met een flush. Oud, WebGL en geen
gloed, om en om. `--shots map` maakt de vergelijking (naast elkaar, en uitvergroot 3x: geen gloed, Canvas 2D, WebGL),
`--verlies` test de terugval, `--zichtbaar` draait in een echt Chromium-venster.

Gemeten in de cloud, 1280x720, drie rondes (ms per beeld, gemiddeld / p95 / slechtste):

| | eerste seconde na het ontwaken | daarna |
| --- | --- | --- |
| Canvas 2D (de oude weg) | 41 / 54 / 58 | 59 / 93 / 118 |
| WebGL | 88 / 203 / 257 | 86 / 140 / 200 |
| geen gloed | 28 / 40 / 48 | 44 / 69 / 80 |

**Dit zegt niets over een echte grafische kaart.** Hier draait WebGL op SwiftShader: de "kaart" is software op dezelfde
vier processorkernen. Elke shader, elke texture-upload met mipmaps en elke kopie terug naar Canvas 2D kost dan
processortijd: het wachten op de kaart (de eerste kopie per beeld) was gemiddeld 39 tot 43 ms, en het werk in de effecten
zelf (vooral uploads en het aansturen) 11 tot 14 ms. Bij de oude weg zit de kost in het rasteren van de drop-shadow-filters
bij de flush (de effecten zelf zijn maar 2 tot 3 ms JS), dus die vergelijking werkt hier niet goed. Op een laptop met een kaart verwacht ik
dat de shaders en uploads bijna gratis zijn en alleen het aansturen (de beurt, een paar drawImage's) overblijft, maar dat
is niet gemeten. **Meet het eerst op de laptop van de opdrachtgever:**

```
node tools/kovu_webgl_meet.js --zichtbaar
```

(de regel `renderer:` moet dan de echte kaart noemen, niet SwiftShader), of in het spel: sandbox, F9 (de prestatiemeter),
Kovu: tuning met Glow on every enemy aan, drie keer 3 bandits, en Kovu: WebGL aan en uit.

Het beeld: vrijwel gelijk. De rand van WebGL is een fractie scherper, de zachte waas om een groot plaatje (het schild)
iets smaller; het vuur stroomt vloeiender. Een animatieframe dat voor het eerst langskomt, houdt een beeld de rand van
het vorige frame (zoals de oude weg bij een vol budget).

### Lag na het aanzetten (04-12-2026)

De opdrachtgever had na het aanzetten nog lag met Kovu. Gevonden en aangepast:
- **Het doek van de beurt wisselde bijna elk beeld van maat** (de maat volgde het aantal vijanden en hun frames, en kromp ook
  weer). Een nieuwe maat is een nieuwe buffer op de kaart. Nu groeit het alleen (`glTel.maat` telt het).
- **De meettool zette WebGL niet echt aan** sinds de softwareterugval (`GLL.soft`): hij mat twee keer Canvas 2D. Nu zet hij
  `GLL.dwing` erbij.
- **F9 toont een regel `kovu`**: WebGL met de naam van de kaart, of Canvas 2D en waarom (software, uitgezet, fout), en per
  seconde `up` (sprites naar de kaart), `new` (nieuwe houdingen) en `resize` (`meterKovu`). Staat er Canvas 2D (software),
  dan blokkeert de browser de kaart en draait de oude weg. Hoge `up`/`new` bij het ontwaken wijst op de opstartpiek
  (`GLL.uploadMax`, `GLL.houdingNieuw` lager zetten, of de houdingen uit een pool halen in plaats van per stuk een texture
  en framebuffer aanmaken).

### Flikkeren bij een framewissel (05-12-2026)

De opdrachtgever zag de gloed op vijanden onder Kovu soms glitchen. Oorzaak: bij een nieuw animatieframe (nog geen stuk)
zou de vijand een beeld zijn vorige stuk houden, maar `glKovuTeken` vergeleek `glStukken.get(vorig.k) === vorig`, en elke
beurt maakt een nieuw vraag-object: die vergelijking faalde altijd, dus viel de aura en de rand bij elke framewissel weg,
en zolang het budget (`GLL.houdingNieuw`) het nieuwe frame liet wachten nog langer. Gemeten met acht gloeiende bandieten
(WebGL gedwongen): 708 van de 872 plaatjes zonder gloed. Nu zoekt hij op de sleutel en vraagt hij de oude sleutel opnieuw
aan tot het nieuwe stuk klaar is: 0 van de 808.

### De kovu-meting in de tester-logging (KLOG, 04-12-2026)

Op verzoek zonder F9: heeft de speler Kovu in de hand, dan meet het spel per poging vanzelf mee en stuurt het als veld
`kovu` in de regel naar de Sheet (kolom extra; de sandbox logt niets, Test 104 en Co-op wel). Grep `KLOG`, `klogStap`,
`klogVeld`. Inhoud: `weg` (webgl, c2d, c2d-software, c2d-uit, c2d-fout), `kaart` (de renderer), `wek` (hoe vaak hij
ontwaakte), `gloeiMax`, en per bak `rust`, `wakker`, `piek` (de eerste 2 s na het ontwaken): `beelden`, `gem` (ms per
beeld), `js` (eigen JS-tijd), `max`, `hik` (beelden boven 50 ms); `gl` telt uploads, nieuwe houdingen en maatwissels.
Lees bij lag eerst `weg`: c2d-software is de oude weg omdat de browser de kaart niet gebruikt. Is `gem` veel hoger dan `js`,
dan zit de tijd in de browser of de kaart, niet in onze code.

**De vergelijking in de Sheet (`KLOG.ab`, 13-12-2026).** Op verzoek van de opdrachtgever meet het spel nu zelf beide
wegen, zodat er geen sandboxmeting op de laptop nodig is. Draait WebGL op een echte kaart (niet in software), dan trekt
elke poging met Kovu uit een knikkerzak (`klogAbTrek`, twee keer `webgl` en twee keer `c2d`, regel 16) welke weg de gloed
deze poging neemt; `klogC2d` zet `glKovuAan` dan voor die poging uit, en een nieuwe poging begint weer op WebGL. Het veld
`ab` in `kovu` zegt welke getrokken is. Schakelt iemand met de hand (`glKovuSchakel`), dan wordt `ab` `mix` en telt de
poging niet mee; met `GLL.dwing` doet hij niet mee. F9 toont dan `Canvas 2D (comparison, this attempt)`. Lezen: zet per
`kaart` de regels met `ab: webgl` naast die met `ab: c2d` en vergelijk `wakker.gem`, `piek.gem`, `max` en `hik`. Wint
WebGL duidelijk, dan stap 2; daarna kan `KLOG.ab` op false (dan is alles weer WebGL).

## Stap 2: de andere effecten naar dezelfde laag (nog niet gebouwd)

Pas beginnen als de meting op de laptop zegt dat WebGL wint (de vergelijking in de Sheet, `KLOG.ab`, hierboven). Volgorde die ik aanraad:

1. **De rode prooirand (Pathfinder, `prooiRandBak` met rood).** Het kleinste stuk: `GL_RAND_FS` is al algemeen
   (kleuren en breedtes zijn uniforms). Een effect `prooi` in `GL_EFFECTEN` met de rode kleuren (255,40,28 en 255,50,30 met 0,7),
   de vlaag `fl` (1,5 bij een flits) in de sleutel, en in de wrapper de tak `rood` net als `groen`. Raakt: de wrapper,
   `prooiRandBak`. Risico: klein; let op het knipperen (`knip`), dat blijft `globalAlpha`.
2. **De rode gloed van de razernij (RAZ, `razStap`).** Zoek eerst hoe die nu getekend wordt (waarschijnlijk ook een
   filter of gebakken rand); dan hetzelfde patroon. Daarna kan Kovu in WebGL ook in de levels aan: `glKovuAan` zonder de
   eis `sandbox`, de knop wordt de standaard (een instelling onder Settings), de oude weg blijft de terugval. Dat raakt
   elk level waar Kovu kan komen, dus vraag de opdrachtgever.
3. **Licht en nevel: de lichtlaag (`licht`, `SCENES`), `PLICHT` (licht op personages), de fakkels (`FAKKEL`,
   `fakkelLichten`, `donkerGatenNa`).** Dit zijn schermvullende lagen, geen randen per plaatje: een eigen soort effect,
   een vak zo groot als het scherm (of half, opgeschaald). Risico: groter. De lichtlaag mengt met `globalCompositeOperation`
   over het hele beeld; in WebGL moet dan of het beeld eronder als texture mee (een kopie van het spelcanvas naar de kaart,
   duur zonder kaart voor Canvas 2D), of het licht los uitgerekend en met dezelfde compositie teruggezet (geen kopie
   nodig, de voorkeur). `PLICHT` is per personage en lijkt op de rand: dat past op de beurt.

Per effect: een sandboxknop om te vergelijken, `tools/kovu_webgl_meet.js` uitbreiden of naar zijn voorbeeld een eigen
meting, en beeldvergelijking met `--shots`.

## Stap 3: de hele tekenlaag (een vraag, nog geen plan)

- **Sprites in batches.** Als steeds meer naar de kaart gaat, wordt de kopie terug naar Canvas 2D het knelpunt en de
  volgorde het probleem. Dan is de vraag of alles in WebGL getekend moet: alle sprites als texture-atlas, getekend in
  batches (een draw call voor veel sprites), Canvas 2D alleen nog voor tekst en HUD (of ook dat). `glSprite` en de
  programma's van deze laag zijn het begin daarvan.
- **Eigen of PixiJS.** PixiJS geeft batching, filters en een scenegraph, maar het spel is een bestand zonder
  afhankelijkheden; het zou een tweede tekenmodel naast `ctx` worden (regel 4). Eigen is meer werk, maar sluit aan op wat
  er is: de wrapper vangt al elk `drawImage`, dus een eerste stap kan zijn dat de wrapper sprites in een WebGL-batch zet in
  plaats van op `ctx`, laag voor laag (eerst de vijanden, dan de achtergrond). Het grootste werk: alles wat nu
  `globalCompositeOperation`, `filter`, clips en `getImageData` gebruikt.
- **Inpakken als app (Electron of Tauri).** Los van WebGL: Electron levert Chromium mee (overal dezelfde GPU-weg, zwaar),
  Tauri gebruikt de webview van het systeem (licht, maar op macOS en Linux WebKit: WebGL2 werkt, de prestaties en de
  filters van Canvas 2D verschillen). Pas na stap 3.

Mijn advies: eerst de meting op de laptop. Wint WebGL daar duidelijk, dan stap 2 met de prooirand (een middag), daarna
Kovu standaard in de levels. Wint het niet of nauwelijks, dan is de oude weg met `KOVU_SNEL` goed genoeg en is stap 3
pas de moeite als de rest van het tekenen ook knelt (zie de prestatiemeter, F9).
