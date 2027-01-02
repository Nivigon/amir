# Werkafspraken voor dit project

Amir: Sun and Bone is een 2D side-scroller in de browser, in één bestand. `index.html` bevat de opmaak,
de stijl en alle code; sprites, achtergronden en geluiden staan los op schijf. Geen buildstap, geen testsuite, geen
afhankelijkheden. `README.md` is de uitleg voor de speler; dit document zegt hoe je eraan werkt.

Dit document is bewust kort. De details staan in `notities/`: lees alleen de notitie van het onderwerp dat je aanraakt.

## Hoe de code in elkaar zit

- De HTML is opgedeeld met commentaarkoppen (`// ---- ... ----`). Zoek op de kop of een codenaam, niet op
  regelnummer: die schuiven bij elke wijziging.
- **`notities/index.md`** is de kaart: per onderwerp de kop, de namen om op te grepen en de notitie. Grep erin op een
  trefwoord in plaats van het hele bestand te lezen.
- Er is al een laadsysteem (lui laden per level), een decorregister (`PROPS`, `VILLAGE`), een tekenlaag en een sandbox.
  Gebruik die, zet er geen tweede naast.
- Een level is een gewoon object. Amir loopt naar links, dus `x` is negatief en loopt op. De velden: `notities/levels.md`.

Op schijf: `karakters/` (Amir en de mensen), `enemies/`, `design/` (decor, achtergronden), `klein/` (dezelfde mappen op
halve grootte), `snij/` (dezelfde sprites zonder lege rand, gemaakt door een script; het spel laadt die: `notities/snijden.md`), `items/`, `music/`, `sounds/`, `tools/` (scripts), `notities/` (documentatie), `sw.js` en
`offline-assets.json` (de webapp). Goedgekeurde Grok-bronnen staan in een `bron/`-map naast het asset.

## Draaien en testen

```
python3 -m http.server                 het spel wil van een webserver komen
python3 tools/levelcheck.py            na elk nieuw of gewijzigd level; geen FOUT voor je commit
node tools/makertest.js                na een wijziging aan de Maker
node tools/rooktest.js                 na een grote wijziging: speelt elk testlevel even
node tools/test.js torch --snel        de tests van een onderwerp naast elkaar: --snel tijdens het bouwen, zonder een keer aan het eind
python3 tools/docscheck.py             voor elke commit: klopt de documentatie nog
```

Meer tools (speelrobot, runecheck, beeldgelijk, schildduel, poorttest, arena-assets, stadlucht): `notities/tools.md`.
Na nieuwe of vervangen sprites: `python3 tools/gen-klein.py`, bij decor `python3 tools/decor_webp.py` (het spel laadt de webp), en dan `python3 tools/gen-offline-manifest.py`. Welk
script na welk asset: `notities/assets.md`.

Er is geen testsuite, dus kijk zelf na wat je aanraakte: speelt het level uit, blijft de speer vindbaar, staat er niets
in de lucht, geeft de console geen 404, blijft `slow` bij filters in de meter (F9) op nul, en schokt niets dat op een eigen klok beweegt (zie "Nakijken zonder testsuite" in `notities/tools.md`). Merkt de speler iets van je
wijziging, werk dan `README.md` bij.

## Regels

Kort hieronder; de volledige tekst met uitzonderingen en codenamen staat in **`notities/regels.md`**. Raakt je werk een
regel, lees dan die regel daar.

1. **Levels van een echte episode blijven met rust.** Er is nu geen bevroren episode; The Clay City (`KLEI_*`) alleen
   aanpassen als de opdracht erom vraagt. Testreeksen (`TEST_`, `BAB_`, `MUR_`, `REI_`, `REINA_`, `STAD_`) mogen.
   Twijfel je, vraag het.
2. **Nieuw werk laat je Tom proberen in een testlevel**, niet in de sandbox (29-12-2026), zonder bestaande levels aan te passen.
3. **Een nieuw testlevel alleen na toestemming**, per geval. Mag het, dan ontwerp je het zelf en leg je achteraf uit wat je koos.
4. **Sluit aan op wat er is** (zie hierboven).
5. **Nederlands achter de schermen, Engels in het spel, geen em-dashes.** Code, commentaar, notities, commits en pull
   requests in het Nederlands; nieuwe teksten voor de speler in het Engels. Een nieuwe menuknop of beginnerstip krijgt ook een Nederlandse
   tekst in `TAAL_NL` (`notities/taal.md`).
6. **Werk op een `claude/*`-branch.** Pull request alleen als daarom gevraagd wordt; een testlevel mag je wel meteen pushen, als pull request openen en mergen (afspraak van Tom).
7. **Vijanden komen niet over keien, ravijnen en treden**; omhoog alleen met een lift. Er zijn vaste uitzonderingen
   (bandiet vault, chaser, schildbandiet springt omlaag, opstapjes): zie `notities/regels.md`.
8. **Geen versienummer in de code.** Een pull request krijgt een titel die zegt wat er nieuw is: die ziet de speler onder Updates.
9. **Een speer in een runeschijf blijft vastzitten.** Een nieuwe speer daarna moet te halen zijn; `levelcheck.py` let erop.
10. **Werk zuinig, maar hou de kwaliteit.** Breed uitzoekwerk naar een Sonnet-subagent, kleine lookups zelf met grep,
    edits altijd zelf. Een losse taak hoort in een eigen, korte chat.
11. **Raak je een onderwerp aan, lees dan eerst zijn notitie** (via `notities/index.md`).
12. **Een baas komt er alleen na toestemming**, per geval. Vijanden, elites, bazen en arena's: `notities/vijanden.md`.
13. **Een stadsverbetering gaat volgens `notities/stad-verbeteren.md`** (eerst precies 3 suggesties, Tom kiest).
    13b. **De kit van Amir verbeteren gaat volgens `notities/kit-verbeteren.md`.**
14. **Impungushe ligt stil.** Breng hem niet zelf ter sprake.
15. **Online spelen is voorlopig voor laptops.** Geen eigen TURN-server bouwen of voorstellen.
16. **Kansen gaan met een knikkerzak** (marble bag), nooit met `Math.random() < kans`.
17. **De telefoon ligt stil** (sinds 28-11-2026): niets voor bouwen, voorstellen of testen.
18. **Goedgekeurde Grok-beelden staan in `bron/`**, met de Grok-ID in de naam. Jij haalt het origineel op, controleert het en zet het erin; Tom hoeft niets te downloaden.
    **Een Grok-ID schrijf je altijd voluit** (36 tekens, zoals `be79e5a0-4d81-4ddc-aacf-fee22078caa2`), in notities, README's,
    commits en de chat: met alleen de eerste 8 tekens vindt Grok de post niet terug. Een korte ID terugvinden: Geschiedenis in
    Grok Imagine doorzoeken op de eerste 8 tekens.
19. **Een kwetsbaar moment van een vijand beweegt**, nooit een stilstaand beeld.
20. **De documentatie houd je zelf bij, elke taak, zonder dat Tom erom vraagt** (zie "Bijhouden").
21. **Wat je in ElevenLabs of Grok maakt, log je meteen** in `notities/licentielog.md` (bewijs van het betaalde account).
22. **De vuurspuwer heeft een basis** (`VUUR_BASIS`): de kit van Co-op Survival, overal behalve in de testlevels. Een wijziging aan hem geldt overal,
    tenzij Tom het over een testlevel heeft.
23. **Een aanval van een vijand heeft vijf stukken**: lange aanloop, versnelling, haal met uitval, klap, herstel. Nooit het tempo van de Grok-clip (`notities/art-stijl.md`).
24. **Een winkel van Duka of Bibi Shani** in een huis van Ishmul, een huis van Kofara of een koepelhut is altijd de kamer uit `WINKEL_KAMERS`. Bij een
    nieuw soort gebouw eerst met Tom overleggen hoe de winkel wordt (`notities/kamers.md`).

## Waar de rest staat

| werk je aan | lees |
| --- | --- |
| een onderwerp in de code | `notities/index.md`, dan de notitie die daar staat |
| een level, episode, vijand of prop toevoegen, de Maker, de sandbox | `notities/levels.md` (plus `notities/maker.md`, `notities/sandbox.md`) |
| Amir, NPC's | `notities/personages.md`; hun karakter: `notities/karakters.md` |
| het keuzescherm (wapen en levens), geen talents meer | `notities/levels.md`, `notities/tribes.md` |
| vijanden, elites, bazen | `notities/vijanden.md` |
| wapens, items, de winkel | `notities/wapens.md` |
| sprites, animaties, Grok, de stijl | `notities/art-stijl.md` |
| assets en welk script erna | `notities/assets.md` |
| muziek, geluid, stemmen | `notities/audio.md` |
| wat er met ElevenLabs en Grok gemaakt is (copyright) | `notities/licentielog.md` |
| multiplayer, Co-op, The Raid, Ishmul | `notities/multiplayer.md` |
| de stad | `notities/stad.md` |
| waarom iets zo is | `notities/besluiten.md` |

In het claude.ai-project staan daarnaast overdrachten per onderdeel (`claude/*_overdracht.md`), de lore en de stijlsheet.

## Bijhouden (regel 20)

Dit doe je zelf aan het eind van elke taak, in dezelfde pull request als de code. Tom hoeft er niet aan te denken.

- Een nieuw besluit van Tom: een regel in `notities/besluiten.md` (datum, wat, waarom).
- Een nieuw onderwerp in de code: een rij in `notities/index.md` en zo nodig een eigen notitie.
- Een nieuwe vaste regel: kort hier, volledig in `notities/regels.md`.
- Klopt iets in een notitie niet meer, verbeter of verwijder het in dezelfde pull request. Verouderde documentatie is erger dan geen.
- Commit in het Nederlands: één regel die zegt wat er nu anders is, daaronder de uitleg.

Drie vangnetten: `tools/docscheck.py` (draai hem voor je commit), een Stop-hook die je terugstuurt als de code
veranderde zonder de notities (`.claude/settings.json`), en dezelfde check bij elke pull request op GitHub
(`.github/workflows/documentatie.yml`).
