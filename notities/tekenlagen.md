# Niet verder tekenen dan in beeld

## niet verder tekenen dan er in beeld komt

`zichtVak(marge)` geeft het zichtbare vak in de coordinaten die nu gelden (`view` van een level en de schok van het schudden zitten erin verrekend), of `null` als de ruimte scheef staat; `vulVak(x, y, w, h)` is een `fillRect` die daar niet buiten reikt; `werkDoek(naam, w, h)` geeft een doek dat hergebruikt wordt in plaats van elk beeld een nieuw canvas. Elke laag die op wereldmaat tekent en door een clip op zijn plek wordt gehouden, hoort hier tegenaan te lopen: de tegellussen van een gang (`tegel` in `drawHolte`), de grondtegel in `scene`, de achtergrondpanelen (`drawLayer`) en de wand en de kap van een schacht (`grotMassa`, `schachtKap`). Dat was het haperen: niet de pixels (het canvas knipt het overschot zelf weg) maar de lussen en de doeken eromheen, in Klim 9 en Test 27 145 en 137 ms per beeld, nu 9. Verander je hier iets, draai dan `tools/beeldgelijk.js`

## de verte als platen

De verte (lucht, zon, drie bergrijen, het land en de nevel ertussen, de tint en het waas) was per beeld ruim tien schermbrede vullingen over elkaar, samen ongeveer een derde van de beeldtijd. Nu staat hij klaar als plaatjes (`vertePlaten`, `verteBak`, `verteTeken`):

- **de lucht**: de lucht en de zon op schermmaat, staat stil op het scherm. De ring om de zon ademt nog: alleen het vakje om de zon ligt er in `VERTE.fasen` (16) standen overheen, elk een keer gemaakt.
- **een strook per bergrij** (verre bergen, tweede bergrij, heuvels): de rij zelf met het land en de nevel die erachter horen er al in. Een strook is aan elke kant `VERTE.marge` (0,3) scherm breder dan het beeld, schuift met de eigen parallax van de rij, en wordt opnieuw gemaakt als de camera eruit loopt (`vertePlaatBak`). Een strook reikt niet verder omlaag dan waar het land van de volgende hem dekkend afdekt.

De tint en het waas (`sc.dim`, `sc.waas`) lagen over alles heen; die zitten nu met `source-atop` in elk plaatje zelf (`verteTint`). Dat komt op hetzelfde uit zolang het geheel dekkend is.

De platen hangen aan alles wat de hoogte bepaalt (`groundY`, de horizon, de heuvellijn, de maat van het venster, het uitzicht, `MIST`, `LAND`, `ZON`): verandert daar iets aan, dan tekent `sceneAchter` de oude weg tot het `VERTE.rust` (2) beelden stilstaat. Tijdens klimmen of zakken van de camera is er dus geen winst. De stad heeft haar eigen stroken (`stadAchter`) en doet niet mee. Gaat het bakken mis, dan zet het spel `VERTE_PLAAT` uit en meldt het een keer.

Het beeld is niet pixel voor pixel gelijk: elk paneel staat op de strook op een hele pixel, dus bergranden kunnen een halve pixel verschuiven (gemeten: 87 tot 92 procent van de pixels gelijk, de rest op de randen, hoogstens enkele tientallen stappen). Nameten: `node tools/beeldgelijk.js --vlag VERTE_PLAAT`.

Gemeten zonder grafische kaart (software, 1280x720): Valse Koning 1 van 37 naar 31 ms per beeld, op 2x van 117 naar 92, Test 13 van 33 naar 26, Baboon 1 van 35 naar 28, Test 24 (veel klimmen) van 33 naar 29. Dat is 18 tot 22 procent; de bovengrens (de verte als een stilstaande foto) was 35.

## de filterbak: een kleurfilter een keer bakken in plaats van elk beeld

Een plaatje tekenen met `ctx.filter` laat de browser het elk beeld opnieuw filteren, en dat is duur. In The Heist (13-12-2026) kostte de bruine makkelijke schildbandiet (`SCHB_TINT`, via `schildKleur`) per stuk bijna de helft van het beeld: drie schildbandieten 89 ms per beeld met de tint en 45 zonder (headless, zonder grafische kaart, dus alleen de verhouding telt). De speler zag het als 43 fps op The Heist tegen 51 tot 55 op Ishmul.

Daarom vangt de `drawImage` van `ctx` dat nu structureel op (`FILTER_BAK`, `filterKopie`, bovenaan de wrapper van de prooi): staat er een kleurfilter (brightness, contrast, grayscale, hue-rotate, invert, opacity, saturate, sepia) en is de bron een geladen plaatje, een ImageBitmap of een doek dat met `filterVast(doek)` als vast is aangemeld, dan tekent hij een kopie die een keer met dat filter gebakken is, zonder filter. Die filters werken per pixel, dus vooraf of achteraf filteren geeft hetzelfde beeld (nagemeten: alleen een paar pixels stof en de vogels verschillen).

- **Wie een filter op een plaatje zet hoeft niets te doen.** De tint van Nyundo, de razernij van de aanvoerder, de verre karavaan, de kist, Dazed op Amir: ze lopen allemaal vanzelf door de bak.
- **Getallen in stappen** (`FILTER_BAK.stap` 0,02, hue-rotate in stappen van 2 graden), zodat een filter dat verloopt (de hyena's op de verre kar, `KV.ver`) niet elk beeld een nieuwe kopie vraagt.
- **Op de getekende maat**: staat het plaatje veel kleiner op het scherm dan het is, dan bakt hij de kopie op de helft, een kwart of een achtste (nooit kleiner dan op het scherm). Dat spaart geheugen en tekenwerk.
- **Grenzen**: hooguit `FILTER_BAK.perBeeld` (8) nieuwe kopieen per beeld, en samen hooguit `maxPx` pixels (16 miljoen, 64 MB, op een apparaat met 4 GB of minder; anders 32 miljoen), daarna gaat de oudste eruit. Een plaatje boven `maxPlaat` gaat de gewone weg.
- **Wat de gewone weg gaat**: blur en drop-shadow (de maat hangt van de zoom af, dus een kopie klopt niet), en een doek dat verandert (`whiteCopy` gebruikt elk beeld hetzelfde doek voor een andere flits). Een eigen gebakken doek dat niet meer verandert meld je aan met `filterVast(doek)`, dan gaat het wel door de bak.

**Zo zie je een nieuwe dure plek**: de prestatiemeter (F9) heeft een regel `filters` met per seconde de treffers in de bak, de nieuwe kopieen, de `slow` tekenbeurten (een filter dat de gewone weg ging) en het geheugen. In de tester-logging staat `filterTraag`: zoveel tekenbeurten per seconde met een filter dat niet te bakken was, alleen als het er een was. Zie je daar een hoog getal, of loopt `slow` in de meter op, dan tekent er iets elk beeld met blur of drop-shadow op een plaatje: bak het dan zelf een keer (zoals `prooiRandBak` of `whiteCopy`) in plaats van het filter in de tekenlus te laten staan. Zet nooit een eigen blur of drop-shadow per beeld op een sprite.

Meten: `tools/filterbak_meet.js` (The Heist, ronde 9c, met en zonder de bak, en een beeld met en zonder).
