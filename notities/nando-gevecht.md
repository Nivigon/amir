# N'dondo: het gevecht (overdracht voor N'dondo: Test 2)

**Gebouwd op 27-12-2026.** Hoe het nu in de code zit staat in `notities/nando.md` ("Het gevecht"). Dit blijft staan om de wensen van Tom en de
raakbeelden. Wat anders werd dan hieronder:

- **De steek heeft een bovengrens** (0,5 Amir, `NDO.steekBoven`). Het blad zit op 0,72 en Amirs sprong komt tot 0,83: met het echte blad paste hij er
  bijna nooit overheen. De wervel kreeg de ondergrens (0,76) die hieronder al als mogelijkheid stond.
- **`s.x` schuift elk beeld mee**, niet pas aan het eind van een slag: anders raken vuur, geest en golf hem waar hij niet meer staat.
- **De strook waar hij uit springt** brandt hem daarna niet meer: de salto landt soms nog in de staart. Een backjump die hij niet leest
  kost hem 2: de straal en de grond.
- **De lichtworp** stopt 0,5 s na het loslaten: licht verzamelt zich in zijn lege hand, en in de vechthouding komt het zwaard in 0,3 s uit goud terug.
- **De kruishaal en de steek** stappen niet dichter bij Amir dan 0,5 (`NDO.vol`): anders stond hij na een paar slagen in hem. De wervel gaat wel door.
- **Een rots tussen hem en Amir:** dan gooit hij ook van dichterbij dan 3 Amir.

**Opdracht (Tom, 27-12-2026, uitgevoerd):** bouw **N'dondo: Test 2** (`NANDO_2` in `NANDO_LEVELS`), waarin Amir tegen hem vecht. Toestemming voor dit
testlevel is er (regel 3); pushen, pull request openen en mergen mag zonder vragen (regel 6). Hij is een elite, geen baas (regel 12).
Test 1 (hem zelf besturen, `NAN`) blijft precies werken. Lees eerst `notities/nando.md`, `notities/reina.md` en `notities/regels.md`.

Wat van Tom komt staat onder "Wat Tom wil". Alle getallen zijn een **voorstel van Claude**, nog niet door Tom gespeeld: zet ze bij elkaar in
een blok (`NDO`) en geef het level een tune-paneel (`tunePaneel`, zoals Golden Opportunity en de stadswacht).

## Wat Tom wil

- Zo zwaar als Reinier ongeveer, en relatief simpel van opzet. Het moeilijke is dat hij de speler **leest**.
- Zijn aanvallen komen uit een knikkerzak, en daarnaast reageert hij op wat de speler doet.
- Gooi je een speer, dan wervelt hij er soms omheen. Gooien moet mogelijk blijven.
- Op de ground slam van de stokken gaat hij naar voren en zet direct de wervel of de dubbele wervel in.
- Uit het vuur van de backjump van Mwenge springt hij weg.
- De wervel kan enkel of dubbel zijn; je bukt tot hij voorbij is.
- Messen komen uit zijn jas. Met het grote zwaard vecht hij van dichtbij.
- Beide doden houden een pauze waarin later een dialoog of finisher past.
- Hij heeft een broer. Die komt later en hoort niet in dit level. Zijn naam staat nog niet vast, gebruik hem dus niet.

## Het gevecht in het kort

Ver weg gooit hij messen en komt op je af. Dichtbij wisselt hij drie slagen af, elk met een eigen antwoord: **stap weg**, **spring**, **buk**.
Doe je steeds hetzelfde (gooien, slammen, vuur), dan leest hij je en straft hij dat. Je kansen zijn na zijn slagen, na een reactie, en vooral
als hij zijn zwaard gegooid heeft en met lege handen staat.

## Stand en getallen

| wat | voorstel | |
| --- | --- | --- |
| levens | 14 | Reinier 14, Reina 16; met health-balk |
| grootte | 1,3 Amir (`NAN.tall`) | niet veranderen |
| zicht | 6 Amir | dan klinkt een keer "Two blades. One grave." |
| ren / loop | 1,1 / 0,35 keer de loopsnelheid van Amir | rennen boven 2 Amir, lopen tussen 1,1 en 2 (loeren); schaal de ms van de lus mee, de voet mag niet glijden (Test 1: 2,9 en 0,8 Amir per s bij de ms in de json) |
| slaat binnen | 1,1 Amir | de steek al vanaf 1,6 |
| adempauze tussen aanvallen | zak 0,35 / 0,6 / 0,9 s | in `stil`, blijft bewegen |
| tussen twee reacties | minstens 4 s | |
| tweede helft | vanaf 7 levens | zie onder |

## Zijn aanvallen

`nando.json` bevat nu `blad`: per beeld `[x stootplaat, y stootplaat, x punt, y punt]` in dezelfde eenheden als `beeld` / 1,44. Tel `dx`, `dy` van
het frame erbij en trek `ax` en `ground` eraf, dan heb je het zwaard ten opzichte van zijn voeten (280 eenheden is 1,3 Amir). **Raak op dat
lijnstuk** (iets dikker, zo'n 0,08 Amir) tegen het vak van Amir, alleen in de raakbeelden hieronder. Zo klopt raak met wat je ziet. Beelden
tellen vanaf 0. Afstand en hoogte in Amir, voor hem is plus. `reis` komt er nog bij (hij stapt mee).

| slag | animatie | raakbeelden | waar | schade | jouw antwoord |
| --- | --- | --- | --- | --- | --- |
| kruishaal | `haal1` | 5 t/m 9 (laag naar voren), dan 19 t/m 23 (omhoog) | punt 0,5 tot 0,8 ver op 0,25 tot 0,4 hoog; dan 1,0 ver, van 0,7 naar 1,3 hoog | 1 per haal | achteruit stappen, of rollen; tussen de twee halen zit 0,5 s |
| steek en door | `haal4` | 5 t/m 9 (steek), dan 14 t/m 18 (doorhaal) | punt tot 1,2 ver op 0,7 hoog; dan 1,1 ver, van 0,75 naar 1,25 | 1 per haal | springen over de steek, niet recht voor hem landen |
| wervel | `haal2` | 7 t/m 13 (achter hem), 15 t/m 25 (voor hem) | achter tot 1,1, voor tot 1,05, op 0,6 tot 0,9 hoog | 1 | bukken of kruipen; springen helpt niet |
| dubbele wervel | `haal2x` | 7 t/m 13, 15 t/m 23, 31 t/m 37, 39 t/m 49 | als de wervel, twee keer | 1 per draai | blijven bukken, niet te vroeg opstaan |

- **De waarschuwing.** De animaties beginnen snel. Houd voor een slag het eerste beeld extra vast uit een zak (0,2 / 0,35 / 0,5 s), met een korte
  glans over het blad (kort bij de haal, langs het hele blad bij de wervel), en laat hem daarbij inzakken: geen stilstaand beeld (regel 19).
- Een slag raakt Amir per haal hooguit een keer. Rollen en het blok van de stokken werken zoals bij Reina (`reinaRaak`).
- **Bukken moet echt werken** onder de wervel, met speer, stokken en fakkel. Komt het lijnstuk toch aan het gebukte vak, geef de wervel dan een
  ondergrens (zoals `hoogMin` bij de zweepman) in plaats van het beeld te veranderen.
- **Zak dichtbij:** 3 kruishaal, 3 steek en door, 2 wervel. Nooit drie keer dezelfde achter elkaar.
- **Bleed quiet.** klinkt als hij Amir raakt, 1 op 3 (knikkerzak).

## Zijn worpen (op meer dan 3 Amir)

| worp | animatie | los | vlucht | schade | antwoord |
| --- | --- | --- | --- | --- | --- |
| klein mes | `worpk` | beeld 18 (na 0,8 s; hand in de jas is de waarschuwing, met "Catch.") | recht, 9 Amir per s, 0,94 hoog, na 6 Amir valt het | 1 | bukken of rollen |
| groot zwaard | `worpg` | beeld 19 (na 0,95 s; knie omhoog is de waarschuwing) | draaiend, 8 Amir per s, 1,0 hoog, blijft na 5 Amir in de grond staan | 2 | bukken |

- Zak op afstand: 3 klein mes, 1 groot zwaard, 2 gewoon doorrennen. Nooit twee keer achter elkaar het grote.
- **Na het grote zwaard heeft hij lege handen.** `trek` volgt vanzelf; pas op beeld 21 van `trek` heeft hij een nieuw zwaard. Vanaf het loslaten tot
  dan (zo'n 1,9 s) staat hij **open**: elke treffer telt dubbel, een worp ook, en hij reageert nergens op. Dit is de grote kans. Raak je hem,
  dan breekt `trek` af, wankelt hij (`geraakt`) en begint `trek` opnieuw; dat kan hooguit een keer per worp.
- De vlucht en het blijven staan zitten al in `nanWerp` en `nanVliegStap`. Voeg de raak op Amir toe en laat muren en decor hem stoppen.

## Zijn reacties (hij leest je)

Alleen als hij je aankijkt en in `stil`, lopen of rennen zit, en na de 4 s. In een slag, in `geraakt`, met lege handen of met zijn rug naar je toe
raakt alles gewoon. Elke reactie heeft een eigen knikkerzak.

| de speler | N'dondo | zak | en dan |
| --- | --- | --- | --- |
| gooit een speer van meer dan 2 Amir | wervelt eromheen (`haal2`), komt dichterbij | 3 ontwijken, 2 raak | de speer vliegt langs en blijft gewoon te halen (regel 9); "Too slow." |
| ground slam, de golf komt op hem af | springt erover en landt in de wervel (`springw`) | 2 springen, 1 raak | op de tweede helft gaat de wervel door in de dubbele; een slam vlak bij hem (onder 1 Amir) raakt altijd |
| vuur van de backjump onder of vlak voor hem | salto achteruit (`salto`) | 2 springen, 1 brandt | op beeld 18 t/m 22 staat hij met een hand op de grond: open, een treffer telt dubbel |

- **Wanneer beslissen.** Zo vroeg mogelijk, want zijn animaties hebben aanloop nodig, en een keer per speer, slam of strook (onthoud het, anders trekt
  hij elk beeld een knikker):
  - **Speer:** bij het loslaten (`jav` in vlucht, op hem gericht). Hij valt veilig tussen beeld 10 en 17 van `haal2`, en beeld 10 komt pas na 0,47 s. Wacht dus als
    de speer ver is, en sla de aanloop over tot hooguit beeld 5 (dan 0,2 s) als hij dichtbij is. Haalt hij het dan nog niet, dan raakt de speer gewoon:
    van dichtbij gooien is dus altijd raak, zonder knikker.
  - **Slam:** al bij `gkStart`, niet bij de golf: die rolt 1250 per s en is er te snel. `springw` is los van de grond op beeld 8 (0,39 s), of 0,11 s als je op
    beeld 5 instapt. Haalt hij het niet, dan raakt de golf.
  - **Vuur:** in `vsKoolZet`, als de strook onder of vlak voor hem komt. Hij kan er meteen uit.
- Tijdens de sprong (beeld 8 t/m 20 van `springw`) raakt de golf hem niet, tijdens `salto` beeld 4 t/m 16 het vuur niet. Verder is hij nooit onkwetsbaar.
- In `springw` tellen dezelfde raakbeelden als bij de wervel, 21 later (28 t/m 34 achter, 36 t/m 46 voor).
- De geest van **Golden Opportunity** ontwijkt hij nooit: dat is de beloning van die speer. Let op: `gsKlap` raakt `reinieren` nu als een gewone steek, dus voor 1 in plaats van
  `GS.zet.schade`. Geef hem bij N'dondo die schade wel; laat Reinier en Reina met rust.
- Een speer in zijn rug gooien raakt dus altijd. Dat is de les van dit gevecht: kies je moment.

## De tweede helft (vanaf 7 levens)

- Een van de twee wervels in de zak wordt een dubbele, en de adempauzes worden 0,25 / 0,45 / 0,7 s.
- **De lichtworp** (vraag van Tom, invulling van Claude, nog niet akkoord): zet hem achter een schakelaar in het tune-paneel, standaard aan. Hij gebruikt
  `worpg`, maar zijn zwaard gloeit goud vanaf de knie omhoog, en er vliegt een doorzichtig gouden zwaard dwars door alle spelers heen (1 schade,
  bukken). Zijn echte zwaard houdt hij, dus daarna geen `trek` en geen lege handen. Verhouding op afstand: 1 op 2 grote worpen is licht. Neem
  de stijl van de geest van Golden Opportunity over (`gsBak`, `gsVoorTeken`): dezelfde kracht, want van dit blad is die speer gemaakt.
- Let op: na het loslaten is in de beelden van `worpg` zijn hand leeg (vanaf beeld 19). Teken bij de lichtworp het zwaard tot het eind over zijn hand,
  of laat het in 0,3 s uit goud licht terugkomen. Dat laatste is mooier en verbergt de naad.

## Geraakt worden en doodgaan

- Een treffer telt 1, open dubbel. Hij wankelt (`geraakt`, 0,86 s) alleen op de eerste treffer na 3 s, of als hij open is; daarna slaat hij terug. Zo kun je hem
  niet vastzetten. Een slag loopt door als je hem raakt. `pijn` 1 op 2 (zak), anders alleen een klap-geluid.
- Dood: `dood1` of `dood2` uit een zak. Op beeld 19 (`dood1`) of 18 (`dood2`) gaat hij in de praatlus (`dood1p`, `dood2p`); laat hem daar nu 1,6 s zitten
  en dan vallen. Maak er een vaste plek van (`NDO.pauze`), want daar komt later de dialoog of de finisher. Dan blijven liggen en vervagen. Het
  geluid `dood` zit al op het goede beeld. In de pauze kan niets hem raken en telt hij al als dood.
- Geen drop in dit level. Later hoort hij **Golden Opportunity** te laten vallen (gebouwd in Co-op en Survival, `notities/nando.md`).

## Aanhaken in de code

- Maak hem een variant in `reinieren` (`s.nando`), precies zoals Reina (`s.reina`): `makeNando`, `updateNando`, `hitNando`. Dan werken speer, stokken, lage zwaai,
  vuur, Kovu, het amulet en Golden Opportunity vanzelf. Loop alle plekken langs waar `s.reina` of `o.reina` staat: `updateReinieren`, `hitReinier`, het tekenblok
  "Reinier, de bijlveteraan" (lijf, `nbox`, balk), `vsIsReinier`, de speer in de rug, de spawn in `readLevel`, de sandboxknop.
- De verkoolde grond en de grondklap: kijk of `vsKoolStap` en `gkRaak` hem via `reinieren` al meenemen; zo niet, doe het zoals bij Reina.
- Laden: `nanLaad` en `nanSndLaad` hergebruiken, met een `nandoLaadLevel` die op de spawn `k: 'nando'` kijkt. `nanVrij` alleen als niemand hem nodig heeft.
- Tekenen: haal het tekenen van een beeld uit `nanTeken` in een eigen functie (animatie, beeld, x, voeten, kant, alpha), en gebruik die in beide levels.
  Dat geldt ook voor `NAN.tik` (geluid en stof) en `nanReis`: een klok, twee gebruikers. Kopieer niets.
- Zijn plek: de `reis` van een slag schuift pas aan het eind in `s.x` (`nanVast`); zijn lijf voor de treffers is `s.x + s.off`. Bots op rotsen en muren (`knockBlocked`),
  ook midden in een slag of salto. Hij kijkt aan het begin van een slag naar Amir en draait niet tijdens een slag.
- Lijf voor de treffers: half 0,22 Amir breed; hoogte 1,3 staand (`loop`), 1,05 in de vechthouding, geknield 0,8. Neem de hoogte uit `beeld` (de bovenkant zonder zwaard
  is het hoofd), of zet hem per animatie vast.
- Co-op hoeft nu niet, maar bewaar elke beslissing (zak, reactie) op `s`, zodat de host het later kan doen.

## Het level

`N'dondo: Test 2`: dezelfde dag en vlakte als Test 1 (`lagen: 'middag'`, `savGrond`, `voorgrond: false`), met `rand: true`, `vredig: true`, `onstKeuze: true` en de wapenkeuze aan
(speer, stokken, fakkel: hij heeft op elk een antwoord). Start -300, hij staat op x -2300, alleen (`spawns: [{x: -2300, k: 'nando'}]`, dus zonder `nando: true`: dat is hem zelf spelen). Twee kalebassen onderweg en een paar grassen, geen struiken op zijn
plek. Twee tips, in het Engels, kort: dat je onder de wervel bukt, en dat hij na zijn zwaardworp met lege handen staat. Na zijn dood is het level uit. Ook een
sandboxknop N'dondo onder Vijanden.

## Volgorde en klaar

1. Tekenen en laden delen met Test 1, hem laten staan, zien, rennen, de aankondiging. 2. De drie slagen met raak op het blad. 3. Geraakt, levens, dood met
de pauze. 4. De worpen en de lege handen. 5. De drie reacties. 6. De tweede helft en de lichtworp. 7. Tune-paneel, tips, sandbox, documentatie.

Klaar als:

- `tools/nando_gevecht_test.js` (nieuw, zoals `tools/reina_test.js`) bewijst: gebukt overleef je de enkele en dubbele wervel, een sprong gaat over de steek, van 5
  speren op afstand raken er precies 2, een golf en het vuur trekken de juiste zak, open telt dubbel, en beide doden eindigen liggend.
- Met `showBoxes` ligt het raaklijnstuk op het getekende blad, in elk raakbeeld, naar links en naar rechts.
- `node tools/nando_test.js` nog zonder fouten is (Test 1), en `levelcheck.py`, `docscheck.py` en `rooktest.js --reeks NANDO_LEVELS` goed zijn.
- `notities/nando.md`, `vijanden.md`, `besluiten.md`, `index.md` en `README.md` zijn bijgewerkt.

Vertel Tom aan het eind kort: hoe hij hem speelt, welke getallen in het paneel staan, en wat je anders deed dan hier staat.
