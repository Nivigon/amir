# Andre: de huurling (codenaam)

Wat dit is: een oude huurling die de speler kan inhuren. Een veteraan-luitenant, een variant op de stadswacht van
Ishmul. Hij beschermt wie hem huurt door met zijn schild zijn rug te dekken. Hij slaat zelf niet (of de mace ooit
gebruikt wordt, beslissen we later). Buiten een gevecht loopt hij achter de speler aan als een maatje.
Verhaal: hij wil zijn laatste leven een doel geven; met het goud koopt hij iets voor zijn kleinkinderen en hij gaat zijn
laatste gevecht in.

Status (20-12-2026): het pakket staat in de repo (`karakters/andre/`), nog niet in het spel. Volgende stap: een
eenvoudige MVP in de arena (Stad 19) om alle animaties zelf te besturen.

## Uiterlijk

- Kaal, lange witte baard met een losse baardsliert (een eigen laag, omdat hij per frame anders hangt), petrolblauwe
  cape, bronzen schouderstuk, verband om de onderarmen, beige broek, bruine laarzen.
- De voorovergebogen, oudere houding is zijn basishouding. Hoofd ongeveer 10 tot 12% groter gemaakt dan Grok hem gaf.
- Lengte in het spel: ongeveer 223 px, zo'n 1,2 Amir (proef op de brug, 14-12-2026).
- Borststuk: een leren borstplaat over de blote borst. Grok tekende de romp wisselend (soms leer, soms blote buik),
  daarom legt de tool het leer er per frame overheen (een vlak per frame, `bv` in de data).
- Schild: het fonteinschild (traanvorm, de fontein van Ishmul), groot, ongeveer 0,74 van zijn hoogte. Vier
  schadestanden (stijl B, versplinterd), die ook op elke gedraaide schildhoek kloppen.
- Wapen: de bronzen mace met golvende flenzen (m2), om te kleuren.

## Het pakket: `karakters/andre/`

| map of bestand | wat |
| --- | --- |
| `andre.json` | maat van het plaatje (`w`, `h`), grondlijn (`ground`), ankerpunt (`ax`, midden tussen de voeten), en per animatie de frames met `ms`, en waar nodig `rootX` (de schildduw schuift vooruit) en `liftY` (sprong) |
| `<anim>/<anim>_NN.png` | de gebakken frames: lijf, schild, mace, baardsliert en borststuk samen, schild heel, kijkrichting links. 530 x 605, de voeten op y 568, anker x 260 |
| `bron/lagen/` | alles om opnieuw te bakken: de lijfframes zonder wapens (`frames/`), de lagen (`items/`: schildhoeken `schild_f*`, schade `schild_sheet_f1-4`, mace, baardsliert, schouderstuk), de volledige stand van de tool (`andre_tool_stand.json`: per frame elke laag met hoek, plek, maskers en borststuk), de archieven van het uitdunnen (`archief/`) en een kopie van de tool (`tool/index.html`) |
| `bron/grok/` | de Grok-bronnen (clips en startbeelden) met de Grok-ID in de naam; `bron/grok/LEESMIJ.md` heeft de volledige links |

De tool zelf is het artifact "Animeer tool Andre" (https://claude.ai/artifact/XeHQ5gNgLXHyHccpDH5rsE). Verander je daar
iets, bak dan opnieuw: render elke frame met `compose()` (leer aan, schade 0) en snijd op hetzelfde vak (stage 120,74
tot 650,679), zodat `andre.json` blijft kloppen.

## De animaties

Alle animaties beginnen en eindigen op de vechthouding (`gvrij_00`) of sluiten via een overgang aan. Duur = som van
`ms`.

| id | naam | frames | lus | aansluiting |
| --- | --- | --- | --- | --- |
| `idle` | Idle (wapens op de rug) | 14 | ja | rust, buiten gevecht |
| `loop` | Lopen (wapens op de rug) | 18 | ja | buiten gevecht, achter de speler aan |
| `ren` | Rennen passief (wapens op de rug) | 16 | ja | buiten gevecht inhalen |
| `pak` | Wapens pakken | 22 | nee | van idle naar vechthouding; hij pakt staand, valt daarbij wat achter en haalt de speler daarna in |
| `gvrij` | Vechthouding | 15 | ja | de basis in gevecht |
| `renA` | Rennen actief (wapens in de hand) | 12 | ja | in gevecht |
| `hit` | Geraakt (klap + herstel) | 12 | nee | terug naar vechthouding |
| `duw` | Schildduw (sprong) | 28 | nee | met `rootX`: zakt in en springt ver vooruit achter zijn schild; wie geraakt wordt vliegt achteruit |
| `bangB` | Schild bonken (oorlogstrom, 2x) | 20 | nee | intimidatie |
| `brul` | Strijdkreet (berserk) | 18 | nee | intimidatie, daarna kan hij berserk gaan |
| `sprA` | Sprong afzet | 15 | nee | voor lage of korte sprongen; de laatste drie frames zijn de lucht |
| `sprH` | Sprong afzet hoog | 15 | nee | dieper door de knieën voor een hoge sprong; zelfde laatste drie frames als `sprA` |
| `sprL` | Sprong landing (schild) | 12 | nee | landing als baas: op een knie, schildarm als muur voor hem, mace-arm omhoog; eindigt met het schild plat op de grond |
| `sprO` | Opstaan na landing | 12 | nee | het laatste frame is precies `gvrij_00` |

Sprong in het spel: afzet (laag of hoog) en dan de laatste frames vasthouden in de lucht, de engine doet de hoogte;
`liftY` zegt hoeveel het lijf in dat frame omlaag geschoven is om binnen het plaatje te blijven, de engine tilt het
terug. Landing, dan opstaan, dan vechthouding.

## Wat de tool nog kan dat het gebakken pakket niet doet

- Schade aan het schild (vier standen): in de tool via de keuze "schade 1-4". Gebakken staat alleen het hele schild.
  Voor het spel later: opnieuw bakken per stand, of de schildlaag los tekenen (de data staat in `andre_tool_stand.json`).
- Zonder schild (als het breekt): de lagen staan los, dus een set zonder schild is te bakken zonder nieuwe Grok-clips.
- Omkleuren van de mace en de cape (zones in de tool).

## Nog open (Tom beslist)

- De drempels voor de schildschade (na hoeveel klappen welke stand) en hoe het in het spel komt: samen met Tom.
- De overgave: hij gooit zijn schild neer en biedt op beide knieën zijn wapen aan met twee gestrekte armen (Grok, nog te
  maken; een eerste knielpose staat in Grok: https://grok.com/imagine/post/2b527c6f-9e7c-464c-8642-ddd44feaef82).
- De schildmuur in multiplayer (schild in de grond, verder met alleen de mace) en het roepen van twee collega's: idee.
- Of hij zijn mace ooit gebruikt.

## Lessen uit het maken

- Altijd animeren vanaf de pose zonder wapens met lege vuisten (`guardvrij.png`); schild en mace zijn losse lagen. Groene
  wapens in de frames verbergen de handen (twee keer gecorrigeerd).
- Pose-to-pose werkt: eerst de piekpose als stilstaand beeld, dan clip vechthouding naar piek en piek naar vechthouding.
- De greep: de vuist ligt over de steel van de mace (een `voor`-streek op de vuist), zodat de steel in de hand verdwijnt.
- De baardsliert per frame meten op de echte punt van de baard, anders hangt hij los.
- Meer lessen: `claude/andre_aanvallen_lessen.md` en `claude/andre_uitdunnen_archief.md` in het Claude-project.
