# Overdracht: Mystery Mission, de eerste quest in Survival

Stand 28-12-2026. Dit is de bouwtekst voor Claude Code, met alleen wat nu geldt. "Voorstel" en "Open" komen van Claude en moeten nog langs Tom.
**Stand: missie 2 is gebouwd in Joyembe: Test 1, zie `notities/joyembe.md`.** Survival en Co-op nog niet; de latere besluiten daarover staan ook daar en gaan voor.
**Eerst bouwen: missie 2 (Joyembe) als elite in een testlevel.** Nog niet in Survival of Co-op.

Hoort erbij, op deze branch:
- `design/missie/README.md`: alle beelden, het gedrag van het venster en twee voorbeeldpagina's in `design/missie/proef/`
- `sounds/jeradi/missie_joyembe.mp3` en `design/missie/missie_joyembe.json` (stem en tijden)
- `notities/mystery-mission/ketting_sjaal_raaf.md` (ankerpunten en scripts) en `schild_vervangen_script.md`
- de raaf: branch `claude/raaf-assets` (`design/raaf/`, `notities/raaf.md`)

## In een zin
Je koopt voor 20 goud een gesloten envelop. Openen is aannemen: een bandiet met een eigen naam komt op de map, en jij moet hem zelf doden voor een mystery bag.

## Missie 2: Joyembe, de beschermde

### Joyembe
- Uiterlijk: het gewone bandietenuniform (indigoblauw gewaad, rode sjerp, kaki broek), met een **kaki hoofddoek**. Hertint 46/.36/.15/.48 (tint, verzadiging, laag, hoog). De hoofddoek heeft dezelfde blauwe tint als zijn gewaad, dus er is per beeld een vlak nodig: `kap.py` in `ketting_sjaal_raaf.md`.
- **Iets groter** dan een gewone bandiet, voorstel 12 procent. `banScale()` geldt nu voor alle bandieten: er is een maat per bandiet nodig (tekenen, raakvak, kling en dolk mee).
- **Levensbalk en naam** boven zijn hoofd, zonder kroontje. Voorstel: 5 levens. Het spel heeft dit al voor de aanvoerder (`s.aanvoerder`, `s.naam`, `vijandHpBalk`). Zet niet `s.aanvoerder` zelf: dat heeft gevolgen bij zijn dood (`aanvoerderDood`: level uit, eindpoort, kopgeld). Geef hem een eigen veld voor alleen balk en naam.
- Hij **werpt af en toe een dolk**, zodat je naar hem toe moet. `makeBandiet(..., dolk = true)` werpt nu een keer (`dolk`, `gegooid`); dat moet opnieuw kunnen.
- **Raaf** op zijn schouder, ook al terwijl hij komt aanlopen. Vliegt weg zodra hij benaderd wordt, landt op zijn lichaam als hij dood is. **Joyembe blijft liggen tot het einde van de ronde**: het wegvegen van het lijk door een lage zwaai (`veeg`) moet bij hem uit.
- **Ketting van slangentanden en lange gescheurde sjaal**: alleen als ze in elke animatie goed zitten. Klaar voor idle, walk, run, slag, worp en dood. Nog te doen: look, flinch, vault, hurk_in, hurk_idle, schouder, schouder_sta, spot, idle_in, sneakdood. Lukt dat niet netjes, laat ze dan weg en meld het.
- Hij geeft geen licht (wens van Tom: bijzonder, maar niet door gloed).

### De twee lijfwachten
- Schildbandieten die altijd bij hem blijven. Ze worden pas actief als je in de buurt komt. Sterft hij eerst, dan vechten zij door.
- Kleuren: gewaad **kaki** 46/.36/.15/.48, broek donkerder 30/.26/.12/.32, cape indigo 238/.40/.06/.22, sjerp rood 357/.76/.16/.62.
- Wacht 1: donkere huid, witte baard. Wacht 2: middelbruine huid, grijze baard.
- Omkleuren zoals `tools/schildman_kleur.py` (vanuit `bron/`). Huid en baard zijn in de proef maar op twee beelden gedaan; voor alle 116 lijven en de executie is een zonekaart nodig. Reken op extra geheugen per wacht.
- **Leren schild**: voorkant `design/missie/schild_leer.png`, origineel in `design/missie/bron/` (derde van links). Alle 81 plaatjes in `enemies/schildbandiet/lagen/schild/` zijn hetzelfde platte schild: 27 standen, elk in drie staten. Per stand een perspectief-vervorming, dan knippen met de bestaande alpha (omtrek klopte 94 tot 98 procent). Schuine standen donkerder, ongeveer 0,77. Zelfde bestandsnamen in een tweede map, `lagen.json` blijft gelijk, een spawn-veld kiest de map. De paden in het script zijn van een andere sessie: aanpassen, en het originele Grok-bestand gebruiken.
- Kijk naar de splinters (`schbSplinters`): kleur die bij leer past. De executie heeft geen schildlaag, die hoeft niet mee.
- **Schildbalk**: 3 balken (de 3 fases van het schild), elke balk bestaat uit 2 helften naast elkaar met een dun donker streepje ertussen en een duidelijke ruimte tussen de balken. Heel donker rood, #7d1111. Elke klap haalt een helft weg, van rechts af: 6 klappen. Balk leeg = schild een staat verder (heel, een hap, twee happen, weg). Het mag niet lezen als 6 balkjes op een rij.
- Code: `schildHpBalk`, `SCHB.schild`. Laat `s.schild` de fase blijven (3 tot 0) en houd de halve klap apart bij, bijvoorbeeld `s.schildHalf`. Kijk na wat verder van `s.schild` af haalt: de draaislag, de Shield Piercer en de val.
- Bestaand foutje dat hier meer opvalt: bij lage zon schijnt de lichtrand van zijn hand door het schild (`persLicht` per laag, `notities/licht-personages.md`).

## Het questvenster en de zijmelding
Zie `design/missie/README.md` en de voorbeeldpagina's. Kort: venster links met het spel ernaast, Jeradi leest voor, woorden lichten op, zegel, zak, Close. Daarna rechts de melding met "I understand", die naar het questlog-knopje vliegt.
- Voorstellen: E werkt ook voor "I understand"; begint de ronde terwijl de melding nog openstaat, dan gaat hij vanzelf naar het boekje.
- Alleen de koper ziet en hoort dit.

## De envelop
- Naam: Mystery Mission. Prijs 20 goud. Tekst: "A sealed letter. It has the symbol of a snake on it. It looks eerie..."
- Je weet vooraf niet welke missie erin zit. **Openen is aannemen**, weigeren kan dan niet meer, en de spawn komt zeker, in de komende rondes.
- Hij is er af en toe en per speler apart, uit een knikkerzak (regel 16). Een stokkenspeler heeft meer knikkers.
- Teamgenoten zien niet dat jij een missie hebt en niet wie je doelwit is.

## Winnen en verliezen
- Alleen jouw eigen laatste klap telt. Een teamgenoot die hem doodt is gewoon pech, daar komt geen regel tegen.
- Gelukt: het questlog zegt dat je terug moet naar **Jeradi**, daar krijg je de mystery bag. Voorstel: ophalen kan niet verlopen.
- In de zak: goud, met kans op een klein item van Kivuli en misschien een gourd. **De getallen rekent Tom later door.**
- Mislukt: "Mission failed" in beeld, missie uit het questlog, 20 goud kwijt, verder geen straf.

## Het questlog
Open boekje naast de tas, toets **L**, alleen je eigen missie. L zet nu het licht (`LICHT`) aan en uit: geef dat een andere toets.
`MENUBALK` (`#menubalk`, `.mbvak`), een regel per knop: `k`, `toets`, `img`, `tel`, `open`, `nieuw`, `titel`, `klik`. Plaatje 34 px in een vak van 44. `nieuw` geeft de gloed voor een verse missie.

## Later: de andere twee missies
1. **De zware**: gedrag van de chaser (`chaser: true`, variant `'as'`), slaat harder, 7 levens, telt wat meer spawnpunten, misschien kleine extra buit voor het team.
3. **De jager**: gaat gericht achter de koper aan, meer levens, misschien iets sneller. Ligt de koper neer, dan pakt hij een ander.

## Meer haakjes in de code (main van 28-12-2026)
- Spawnpunten: `MPC_TREK.punten`, `mpcRondeTal`; voorbeeld buiten de trekking: `MPC.reinier.telt`.
- Goud en score: `MPC.punten`, `MPC.killGoud`, `MPC.rondeGoud` (`notities/economie.md`).
- Knikkerzak per potje: `mpcZak(naam, knikkers)` in `pvp.coop.zakken`.
- Jeradi: `JER`, `jerBesluit`, `jerE`, `jerKistOpen` (`notities/gerard1.md`). Tas: `INV_DING`, `ZELD`.
- Co-op: de host denkt voor de vijanden en moet weten wie de koper is en wie de laatste klap gaf. De missie zelf gaat alleen naar de koper.

## Open, voor Tom
1. Waar koop je de envelop? Voorstel: bij Jeradi in het kistje.
2. Wanneer mislukt hij door het einde van de ronde? Kijk na hoe een ronde eindigt.
3. Mag je een ongeopende envelop doorgeven?
4. Solo: is de knikkerzak dan een kans per bezoek?

## Regels
Sfeer: de opdrachtgever blijft mysterieus, noem Martine en de slangengod niet. Nieuwe teksten eerst langs Tom. Telefoon niet meenemen (regel 17). Na afloop `notities/` en `notities/besluiten.md` bijwerken (regel 20).
