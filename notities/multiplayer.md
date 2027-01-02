# Multiplayer: de lobby, Co-op Survival en Duel

`MP_KAARTEN`, `MP_SOORTEN`, `mpStandaard`, `mpLobbyToon`, `mpWijzig`, `mpStart`, `mpSpelStart`, `pvpDuelStart`, `mpNaarLobby`;
Co-op: `MPC`, `MP_COOP_LEVEL`, `mpCoopStart`, `mpCoopStap`, `mpcUpdate`, `mpcHitDoor`, `mpcStandZend`, `mpcStandLees`, `mpcHostStap`;
de winkel: `MPC_WINKEL`, `MPC_WINKEL_KAMER`, `mpcWinkelIn`, `mpcWinkelUit`, `mpcWinkelToon`, `mpcWinkelKoop`, `mpcKlaarDruk`, `mpcGoudIedereen`, `mpcFcModus`, `GRISGRIS`;
de versies van de map: `MPC_VERSIE`, `mpcVersieZet`, `mpcVersieWissel`, `mpcFakkelsStap`, `stad_diepnacht`, `donkerGatenNa`;
drie spelers: `PVP.max`, `pvp.peers`, `pvp.spelers`, `pvp.anders`, `pvpGastErbij`, `pvpGastWeg`, `pvpZendAan`, `MP_DOOR`, `mpcDodenStap`

De knop **Multiplayer** in het hoofdmenu (was PvP, de id is nog `btnpvp`, het scherm nog `menuPvp`). De verbinding is die
van `notities/pvp.md` (PeerJS, met het relais als vangnet). Dit document is het plan voor de hele modus, uit een grill met de
opdrachtgever (november 2026). Wat gebouwd is staat erbij; de rest is de afspraak voor de volgende stukken.

## Voor wie (november 2026)

Online spelen is voorlopig voor laptops: twee of drie, elk op zijn eigen netwerk mag. Een telefoon op mobiele data hoeft
niet (afspraak met de opdrachtgever). Tussen gewone thuisnetwerken verbinden de laptops rechtstreeks (STUN); lukt dat niet,
zoals op kantoor, een universiteit of hotel-wifi, dan gaat het na `PVP_RELAY.na` seconden vanzelf via het relais. Stap 3
van de netcode (een eigen TURN-server, Metered of Cloudflare) staat daarom in de wacht tot de opdrachtgever erom vraagt
(regel 15 in `CLAUDE.md`). Het relais en de gratis TURN-servers in `PVP_ICE` blijven staan.

**Welke weg de lijn neemt (Safari, november 2026).** Een gast in Safari op dezelfde wifi had een hoge ping en een
schokkerige Co-op. Safari verstopt zijn eigen adres achter een `.local`-naam, en lukt de rechtstreekse lijn op het netwerk
dan niet, dan gaat PeerJS stil via een gratis openbare TURN-server: traag, en in Co-op merk je dat het meest. Daarom meet
`pvpRouteMeet` (elke `PVP_NET.route` seconden, uit `getStats`) welke weg de lijn echt neemt: `lan`, `net` of `turn`
(`pe.route`, `pvpTurn`). De lobby zegt `direct, local network`, `direct` of `via TURN server, slow`, en de HUD zet
`(TURN)` of `(relay)` achter de ping. Verder gaat het sleutelbericht van de vijanden ('v' met alles, elke `MPC.sleutel`
seconde) over het betrouwbare kanaal: over het snelle kanaal viel zo'n groot bericht in zijn geheel weg zodra een stukje
zoekraakte. Blijkt het TURN te zijn, dan helpt alleen stap 3 echt, en die wacht op de opdrachtgever.

## Bouwvolgorde

1. **Multiplayer en de lobby** (gebouwd). Host of Join, daarna allebei in de lobby. De host kiest de modus, de map en de
   regels; de gast kijkt mee en drukt Ready; de host drukt Start. Duel werkt zoals PvP, met de regels uit de lobby. Escape
   (pauze, Menu) brengt allebei terug naar de lobby met de verbinding nog open; **Leave the lobby** verbreekt hem.
2. **Co-op Survival** (gebouwd, zie "Co-op Survival: hoe het gebouwd is" onderaan). De aangepaste map, rondes met
   vijanden, elkaar niet raken, tonnen met de knikkerzak, de revive, het wapenrek, punten en het eindscherm.
3. **De winkel en de economie** (gebouwd, zie "De winkel: hoe het gebouwd is" onderaan). De binnenkamer, goud, de
   prijslijst, Ready, de upgrades.
4. **Drie spelers** (gebouwd, stap 2 van de netcode, zie "Drie spelers: de ster" onderaan). Co-op voor twee of drie; het
   Duel blijft een tegen een.


## De lobby (gebouwd)

- `pvpVerbonden` start niet meer meteen het duel, maar opent de lobby (`mpLobbyOpen`, de klasse `lobby` op `menuPvp`).
- De host bewaart zijn instellingen op het apparaat (`amir.mp` in localStorage, `mpLaadInst`); elke wijziging gaat als
  `{t: 'lobby', inst}` naar de gast (`mpWijzig`) en zet de Ready van de gast weer uit.
- Elke gast drukt Ready (`{t: 'klaar', aan}`, bij de host in `pvp.klaarVan` per slot); pas als iedereen klaar is mag de host
  op Start (`mpKnoppen`; met drie spelers mag het Duel niet). Start stuurt `{t: 'start', regels, spelers}` en iedereen start
  met dezelfde regels (`mpSpelStart`). Onder de eerste regel staat wie er in de lobby staat (`#mpspelers`), bij de host met
  de code erbij, zodat een derde nog kan inbellen.
- In een potje: bij de host (en in het Duel, en na game over) stuurt `toMenu` `{t: 'lobbyTerug'}` en gaan allebei naar de lobby
  (`mpNaarLobby`); een gast midden in Co-op gaat alleen zelf weg (`mpGastUit`). Is de verbinding weg
  (`pvp.weg`), dan sluit `toMenu` hem (`pvpStop`) en sta je weer bij Host en Join.
- Wat de gast kan kiezen: niets. Alleen de host stelt in.

### De versiecontrole (gebouwd, 27-12-2026)

`MP_CODE`, `mpCode`, `mpCodeStand`, `mpVersieToon`, `#mpversie`

Een gast met een oude pagina kende de map The Broken Tower niet. `mpcKaart` valt dan stil terug op klein Kofara, en omdat dat niet bij de
gekozen map hoorde ging de winkel niet als hof open maar zette hem in de oude winkelkamer.

- Host en gast sturen elkaar een som over hun eigen script (`cd` in `welkom`, en het bericht `code`). Geen datum: een uitrol met alleen
  documentatie houdt zo niemand tegen. De datum (`versieTijd`) zegt alleen wie de oudste heeft.
- Verschilt de som, dan staat boven de knoppen wie moet verversen. De host kan niet starten en de gast kan geen Ready geven. Wie zelf de
  oudste heeft krijgt de knop **Refresh the page**. Verversen verlaat de lobby, dus hij moet daarna opnieuw met de code erin.
- Stuurt een gast binnen `MP_CODE.geduld` seconden niets, dan speelt hij een versie van voor deze controle en telt hij als oud.
- Terugkomen midden in een potje (`MP_TERUG`) wordt niet tegengehouden: de controle telt weer zodra het team in de lobby is.

Testen: `node tools/versiecontrole_test.js` (host en gast gelijk, ouder, nieuwer en van voor de controle).

### Duel-regels

| regel | standaard | wat |
| --- | --- | --- |
| Rounds | Best of 3 | 1, 3 of 5 rondes; `pvp.winst` is de helft naar boven (was `PVP.winst`) |
| Lives per round | 3 | 1 tot 5 (`pvp.levens`, `levensStart` geeft dit in een potje; er zijn nu 6 hartjes in de HUD) |
| Longer roll cooldown | aan | `PVP.rolKoel` (1,2 s) of de gewone `ROL.koel` |
| Shop and gold | uit | vinkje: de winkel van het Duel (`pvp.dw`, zie "De winkel van het Duel" in `notities/pvp.md`); de rijen hieronder staan er alleen met het vinkje aan (`winkel: true` in `MP_DUEL_RIJEN`) |
| Starting gold | 100 | 0 tot 200, per 10 (`goud0`); de designer als host tot 300 (`mpGoudMax`) |
| Shop before round 1 | aan | eerst allebei naar de winkel (`winkelEerst`) |
| Shop between rounds | After every round | Never, of na elke 1, 2 of 3 rondes (`winkelNa`) |
| Gold at each shop | 50 | 0 tot 200, per 10, bij elke winkel tussen de rondes (`goudErbij`) |

Het wapen (speer of stokken) kiest ieder zelf in de lobby, ook voor het Duel (zie "Het wapen"). De kit in het Duel is die van
Co-op: stof in de ogen met de speer, de grondklap met de stokken (5 s afkoeling, `GK.koelCoop`). Zie "De kit" in `notities/pvp.md`.

### Co-op-instellingen

| instelling | standaard | bereik |
| --- | --- | --- |
| Enemies in round 1 | 1 | 1 tot 6 |
| Extra enemies per round | 1 | 1 tot 3 |
| Shop after every | 3 rondes | 2 tot 6 |
| Time between rounds | 10 s | 5 tot 30 |
| Spears in the rack | 4 | 0 tot 4 |
| Gourd chance in a barrel | 30% | 0 tot 100, per 10 |
| Starting gold | 0 | 0 tot 200, per 10: ieder begint met zoveel in zijn beurs (`goud0`, in `mpCoopStart`); de designer als host tot 500 (`mpGoudMax`, de host knipt het af in `mpStart`) |
| Start in the shop | uit | vinkje: voor ronde 1 eerst allemaal naar de winkel; de host zet `fase: 'naarWinkel'` (`winkelEerst`) |
| Enemies | alles aan | per soort Off/On, of Off/Easy/Hard/Both |
| Enemies on the map at once | 10 | 4 tot 20, blok Scaling (`tegelijk`): hooguit zoveel vijanden tegelijk op de map (was het vaste `MPC.tegelijk`) |
| More on the map | None | None, of +1 per 4, 3, 2 of 1 rondes (`groei`, `mpcTegelijk`) |
| Most on the map | 20 | 10 tot 30 (`plafond`, `MPC_SCHAAL.plafondMax`): verder groeit het niet; onder het startgetal telt het startgetal |
| Caravan rounds | Off | Off, Sometimes of Before every shop (`kvRonde`, blok Caravans, alleen Ishmul): een ronde is een karavaan van The Heist (`KV_RONDE`, zie notities/karavaan.md) |
| Faster spawns | None | None, 3, 6 of 10% per ronde sneller binnendruppelen (`tempo`, `mpcTussen`): `MPC.tussen` keer (1 - p) tot de macht ronde - 1, niet onder `MPC_SCHAAL.tussenMin` (0,35 s) |

De soorten en hun twee versies (`MP_SOORTEN`):

| soort | makkelijk | moeilijk |
| --- | --- | --- |
| slangen | zandslang | zwart, knock en fosfor |
| bandiet | gewone bandiet | elite-garde, en die is in Co-op echt moeilijker: 5 levens, altijd een dolk die hij eerst werpt, iets sneller |
| schildbandiet | `niveau: 'makkelijk'` | normaal |
| kooiman | de standaard-kooiman, zijn kooi breekt (`kooiKapotZet`, sinds 20-12-2026) | dezelfde |
| schorpioen, hyena, zweepman, kruisboogbandiet | een vinkje | |

Bazen (panter, baviaan, Nyundo, Murghtaan) staan er niet in (regel 12, en de opdrachtgever wil ze voorlopig uit).

### De broekkleur (gebouwd)

`MP_BROEK`, `mpBroekZet`, `mpBroekVrij`, `mpBroekAnder`, `mpBroekStart`, `pvp.broek`

Links naast de lobby (`#mpamir`, in `#mplinks`, een kind van `#start`, zichtbaar met de klasse `mplobby` op `#start`) staat je eigen Amir
in de idle, met pijltjes ernaast, zoals de broekkeuze van Test 73 (`BROEK`, `broekBeeld`). De lijst is het eigen paars van
Amir (geen lapje) plus `BROEK.kleuren`. Ieder kiest zelf, ook een gast; `{t: 'broek', id}` gaat naar de anderen bij het
openen van de lobby en bij elke wissel (een gast via de host). Een kleur die een ander draagt slaan de pijltjes over. Kiezen
twee tegelijk dezelfde, dan houdt het laagste slot hem (de host eerst) en schuift de ander door naar de eerste vrije
(`mpBroekAnder`). Standaard is de host paars, de eerste gast rood en de tweede turkoois (`MP_BROEK_STANDAARD`); de laatste
keuze staat op het apparaat (`amir.mpbroek`). In het spel geeft `broekNu` de eigen kleur zolang `pvp`
loopt, en `pvpTeken` tekent de ander in de zijne. Geldt in Co-op en in Duel, want de lobby is dezelfde.

### De naam en het team in de lobby (gebouwd, 19-11-2026)

`MP_NAAM`, `mpNaamZet`, `mpNaamAnder`, `mpSpelerNoem`, `mpNamenZien`, `mpNaamTeken`, `mpTeamToon`, `mpTeamTeken`, `pvp.naam`, `#mpnaam`, `#mpteam`

- **De naam.** Bovenaan naast de lobby (`#mpnaam`, hooguit `MP_NAAM.max` 14 tekens, `mpNaamSchoon` haalt stuurtekens en `<>`
  weg) typt ieder zijn naam, bewaard op het apparaat (`amir.mpnaam`). Net als de broek en het wapen: `{t: 'naam', n}` naar de
  anderen (in `MP_DOOR`, een nieuwe gast krijgt de namen in `pvpGastErbij`). Zonder naam heet je naar je broek.
  `mpSpelerNoem(p, klein)` is hoe een speler heet in elke melding (weg, Give 5 gold, de revive, de camera van een dode).
- **De dobbelsteen** (`#mpnaamrol`, `mpNaamRol`, `MP_NAAM_ROL`): naast het naamveld geeft een klik een stoere naam uit een vaste
  lijst van 50, van Afrikaanse koningen, krijgers en koninginnen (Shaka, Sundiata, Nzinga, Menelik, Taharqa) en woorden voor
  kracht en roofdieren (Jabari, dapper; Simba, leeuw; Jomo, brandende speer; Gamba, krijger; Hondo, oorlog). Nooit je eigen
  naam of een die een ander in de lobby al heeft. Elke naam past in `MP_NAAM.max`.
- **Boven het hoofd.** `pvpTekenEen` tekent boven het pijltje en de hartjes een naambordje (`mpNaamTeken`): Archivo 800, licht
  met een zwarte rand, op een donkere pil met een streepje in de broekkleur (`MP_NAAM.kleur`); van een dode half doorzichtig.
  Je eigen naam zie je niet. In Co-op en in het Duel.
- **Namen zien of niet.** Het vinkje **Show names above heads** (`#mpnamen`, `amir.mpnamen`, standaard aan) is per speler en
  gaat niet over de lijn. Solo is het weg.
- **Het team.** In de lobby onder de spelersregel (`#mpteam`, niet solo) per speler een heldenkaart (de opdrachtgever koos
  uit drie varianten, 19-11-2026): zijn Amir in de idle in een gloed van zijn broekkleur (`--kl`, uit `MP_NAAM.kleur`), met de
  stokken het staande stokframe (wie rechts van jou staat kijkt naar links), de naam in hoofdletters, broek en wapen, en
  onderaan een strook Host, Ready of Not ready. Getekend in de lus van het
  voorbeeld (`mpTeamTeken` in `mpBroekStart`), opnieuw opgebouwd alleen als er iets verandert (`mpTeamSleutel`).
- **De indeling: team links, instellingen rechts** (de opdrachtgever koos uit drie mockups, 23-11-2026). Links staat het
  hele team op een rij (`#mplinks`, `#mpteamrij`): je eigen vak (`#mpamir`) groot, met onderaan je eigen strook Host,
  Ready of Not ready (`#mpikstatus`), en ernaast de kaarten van de anderen (`#mpteam`, je eigen kaart staat er niet meer
  in), en zolang er plek is een lege kaart **Open slot** met de code (`.mpkaart.leeg`; in Duel tot twee spelers). De ping
  staat eronder. Rechts alleen de instellingen, zonder grote titel en zonder eigen scrollbalk: Co-op Survival in twee
  kolommen (`.mpkol`: links de regels en het licht, rechts de vijanden). Op 1280x720 past alles zonder scrollen; het
  paneel centreert met `safe center`, zodat te hoge inhoud nooit meer boven uit beeld valt.
- **Live meekijken.** Elke klik van een ander op zijn broekpijltjes of wapenknop komt meteen over (`broek`, `wapen`). Zijn
  kaart licht dan even op in zijn kleur (`.wissel`, `pvp.teamFlits`) en zijn Amir vloeit over van de oude naar de nieuwe
  keuze (`mpTeamWissel`, `pvp.teamOud`, net zo lang als je eigen voorbeeld, `BROEK_VB.over`).
- **Even groot met de stokken.** Het stokframe heeft boven het hoofd meer lucht dan de idle, maar dezelfde pixels per Amir;
  `mpAmirVak` knipt het even hoog als de idle om het lijfmidden, zodat Amir met de stokken net zo groot staat (in het
  eigen voorbeeld en op de kaarten, allebei via `mpAmirTeken`). Ready zag eerst alleen de host; nu stuurt hij `{t: 'klaarStand', k}` na elke Ready, en een
  `lobby`-bericht zet hem bij de gasten weer leeg.

### Het wapen: speer of stokken (gebouwd, 16-11-2026)

`mpWapenEigen`, `mpWapenZet`, `mpWapenAnder`, `mpWapenToon`, `mpStokken`, `mpWapenLevel`, `pvp.wapen`, `#mpwapen`

Onder de broek naast de lobby kiest ieder zijn stam, **Mkuki** (Spear) of **Bhubesi** (Induku sticks, de stokken van `notities/stokken.md`; de namen: `STAMMEN` in `notities/vechtgids.md`), net als
de broek: per speler, bewaard op het apparaat (`amir.mpwapen`), `{t: 'wapen', w}` naar de anderen (in `MP_DOOR`, en een nieuwe
gast krijgt de keuzes in `pvpGastErbij`). Met de stokken start het potje (Co-op en Duel) als een level met stokken: `mpWapenLevel`
zet `stokken`, `geenSpeer` en `rugMax: 0` in de kopie van het level, dus geen speer, geen rug en geen worp. Het voorbeeld naast
de lobby staat dan in het staande stokframe.

In Survival en Co-op (niet in het Duel) is er een derde knop, **Torch**: de vuurspuwer (`mpVuur`, `mpVuurVan`). `pvp.wapen` blijft dan `'stok'`, met `vu: 1` in
het bericht. Zie "In Survival en Co-op" in `notities/vuurspuwer.md`. Zijn finisher op een bandiet (bericht `fin`) staat in `notities/brandende-bandiet.md`.
- **De lage slag (16-11-2026):** gebukt slaan is met de stokken de lage slag (`stokLaag`, zie "De lage slag" in
  `notities/stokken.md`), in plaats van de lage zwaai van de speer die hier eerst tijdelijk zat. Hij loopt op `atkStok`
  en `atkFrame`, dus de andere Amir, de treffers van de gast (`mh`) en Duel (`ss`, `STOK.punt`) werken zoals bij de slag.
- **De counter** is in Multiplayer altijd de stun (`stokTreffer`), zodat het op elke laptop hetzelfde is.
- **Co-op, een treffer van de gast:** de gast stuurt in `mh` zijn slag mee (`st` de set, `sf` het frame, `co` Full Circle,
  `hw` Hardwood); `mpcTrefferVanGast` zet die tijdens de treffer in `atkStok`, `atkFrame` en `atkCombo` (en `stokHoutGast`),
  zodat de schade, de counter door de dekking en de stun van de gast zijn en niet van de host. Daarna `stokTreffer` met
  `'gevolg'` (de reeks, het wankelen, de stun); de gast speelt zelf `'gevoel'` (de klap, hitstop, de lens). Dat lost ook op
  dat een treffer van een gast vroeger met de steek van de host rekende.
- **Duel:** het `s`-bericht heeft `ss` (de stokset); `pvpTekenEen` rekent de punt en de reik van die slag uit `STOK.punt` en
  `STOK.reik`. Elke nieuwe slag telt als nieuwe steek (`pvp.sn`, ook een gebufferde die op frame 0 begint). De stapslag stapt
  niet door de andere Amir heen (`stokVijandVoor`). Het blok vangt een klap van de ander via `hurtPlayer`, zoals in een level.
- **De winkel:** een artikel met `speer: true` (speer, gif, Full Circle en zijn upgrades, extra speerslot) ziet een stokspeler
  niet, een met `stok: true` (**Hardwood sticks**, 40 goud: de slag, stapslag en slag 2 kosten 0,75 in plaats van 0,5,
  `STOK.schadeHout`, `stokHoutNu`) alleen hij (`mpcWinkelVoorMij`). Het rek en `mpcSperenTerug` geven hem geen speer.
  **STOK_SPEER (14-12-2026):** wat er ook een speer in zijn hand zet, `stokSpeerWeg` haalt hem elk beeld weg (met de
  stokken in Multiplayer of uit het keuzescherm, `stokGeenSperen`), en de sprong kiest met de stokken nooit de speersprong
  (`wantSpear` kijkt naar `STOK_AAN`). Eerst stond `spear` soms aan: op de grond zag je de stokken, maar in de lucht
  ineens een speer, tot het volgende level.
  **Terugkomen (MP_TERUG) houdt het wapen:** `herin` stuurt `w` (het wapen) en `br` (de outfit) uit de lobby mee; de gast
  zet ze in `mpTerugStart` voor `mpCoopStart`, want de lobby gaat bij terugkomen niet open. Eerst kwam een stokspeler
  na een refresh terug met de speer. `tools/mptest.js --terug --spelers 2 --stokken gast` kijkt het na.
- **Lion Claw sticks (19-11-2026):** na Hardwood sticks (`eis: 'hout'`, 80 goud) de klauwstokken: de slag, stapslag en
  slag 2 kosten een heel leven (`STOK.schadeKlauw`), en Amir heeft de witte botstokken met de leeuwenklauw in elke set
  (`STOK.klauwDir`, pas geladen bij de koop: `stokKlauwLaad`, `stokUitBank`, `stokSlipNu`). `stokHoutNu` geeft nu 0, 1
  (Hardwood) of 2 (Lion Claw), en dat getal gaat als `hw` mee met een treffer van een gast. De teamgenoot ziet de klauwstokken
  vanzelf, want het beeld gaat als pad over. Een `eis` in de winkel noemt nu de naam van wat eerst moet ("Buy Hardwood sticks first.").
- **Gold King sticks (19-11-2026):** de keuze naast Lion Claw (`sluit` in `MPC_WINKEL`: heb je de een, dan "You chose ...", ook
  80 goud na Hardwood). Slaat als Hardwood (0,75), en een stokslag op het schild van de schildbandiet haalt een stand extra af uit de
  knikkerzak `STOK.goudSchild` (2 op 3, `ardhiKnikker('goudSchild')`), en de counter (`atkStok === 'draaislag'`, stun of
  gewoon, en die komt alleen na een gevangen klap) ramt het hele schild altijd in een klap kapot (`hitSchildman`, met de
  crit-ster en de zware breuk `schbRam`: `HOUT.ram`, twee lagere houtklappen, een langere naklap, `ton_breek.mp3`, hitstop
  0,18, meer schok en splinters; sinds 14-12-2026, daarvoor 50% kans
  op een stand extra met `Math.random`). `stokHoutNu` geeft 3. De stokken uit
  `STOK.skins.goud` (zwart met het gouden leeuwenkopje), en de kwast van gouden manen hangt als slip aan de knoop.
- **De Pathfinder Spear (22-11-2026):** een speerartikel (`speer: true`, 40 goud, een per speerplek, `koop.pathfinder` telt hoeveel, `mpcWinkelHeb` is uitverkocht bij 1 + `RUG_MAX`), zie "de Pathfinder
  Spear" in `notities/speer.md`. Doorboren beslist de gast zelf (`pfDoorRaak` in `mpcHitDoor`: zijn speer vliegt bij hem
  verder); in `mh` gaan dan `pf` (Marked Prey: `mpcTrefferVanGast` zet `prooiGast`, `prooiRaak` stuurt `{t: 'prooi', a, id}`
  naar de anderen), `wd` (Open Wound: `wondGast`, de host laat hem bloeden en stuurt de spat als `wondDrup`; beide effecten gaan met `te` terug naar de gast, voor zijn tester-log) en `wp` (het
  was een worp: `worpGast`, die scheurt geen wond open). De upgrades `pfmerk`, `pfwond` en `pfzweep` (14-12-2026) staan in het doek
  van de Pathfinder (`eis`).
- **Het zijpaneel van de winkel (22-11-2026):** een klik op een artikel kiest het (`mpcKeus`, een gouden rand) en het paneel
  `#wkinfo` laat de naam, de sfeertekst (`sfeer`, met de bron `bron` schuin eronder), de uitleg en **Buy** zien
  (`mpcInfoToon`); een dubbelklik koopt meteen. Sfeertekst staat nu bij de Pathfinder Spear en het gif; de inventory
  laat die van het gif ook zien (`INV_DING.gif.sfeer`, `#invsfeer`). De winkel buiten Co-op koopt nog met een klik.
- **De grondklap (16-11-2026):** een stokspeler heeft in Co-op de grondklap van `notities/stokken.md` (`mpWapenLevel` zet
  `grondklap`, niet in het Duel), met 5 s afkoeling (`GK.koelCoop`). Een treffer van de golf van een gast gaat in `mh` met
  `gk` (begin, eind van "recht eronder", richting, schade, knock) naar de host, die er tijdens de treffer `gkRaak` van maakt,
  zodat de schade en de terugduw van de gast zijn (`gkVan`, `gkKnock` op de vijand). De klap zelf (golf, stof, geluid) gaat
  met `{t: 'gk'}` naar de anderen (in `MP_DOOR`), alleen voor het beeld (`gkKlapBeeld`). De grondklap is de basis van de stokken
  (de kaart `gk`, altijd Owned) met drie upgrades: heavier, wide quake en shockwave (zie "de kit" in `notities/stokken.md`).
  `tools/mptest.js --stokken host,gast --soorten bandiet` kijkt het na.
- **Open:** de stokken doen alleen bij een bandiet een halve treffer (`stokSchade` zit alleen in `hitBandiet`); bij de andere
  vijanden is een stokslag een hele. In het Duel kost elke stokslag een leven, net als een steek. De slippen aan de grip
  tekent alleen je eigen Amir. Testen: `tools/mptest.js --stokken gast` (of `host`, met `--duel`).

## Co-op Survival (stuk 2, de afspraak; gebouwd)

- **Wie stuurt de vijanden:** de laptop van de host denkt voor alle vijanden en stuurt hun plek en plaatje naar de gast (net
  zoals `pvpVang` dat voor Amir doet). Op dezelfde wifi merk je de vertraging niet. Een treffer van de gast gaat als bericht
  naar de host, die de hit-functie aanroept. Een vijand kiest de dichtstbijzijnde levende Amir als doel.
  Een speler op een ander niveau dan de vijand (de vloer onder hem scheelt meer dan `BAN_HOOGTE` met die van de vijand,
  een galerij, dak of terras) komt achteraan: staat er een teamgenoot op het niveau van de vijand, dan gaat die voor, hoe
  ver ook (`MPC_NIVEAU` in `mpcDoel`). Vogels doen niet mee. Een kruisboogschutter en een spugende slang (zwart, knock)
  houden een speler op een ander niveau wel als doel, maar alleen met een vrij schot: zit er grond, rots of een galerij of
  dak van de stad tussen, dan zoeken ook zij een ander (`mpcSchutter`, `mpcSchotVrij`). Een slang of schorpioen naast een
  kei blijft je op die kei bijten: een kei telt niet als ander niveau.
- **Elkaar niet raken:** geen steek, zwaai of speer van de een raakt de ander. Een speer van de ander in de vlucht zie je niet, maar wel als hij neerkwam (zijn `jav` uit `s`, als `st` niet `vlucht` is) en zijn losse speren op de grond (`ls`, `pvpLosZend`, `pvpLosTeken`, zie "Wat er over de lijn gaat" in `notities/pvp.md`). Alleen beeld: oprapen kan alleen wie hem gooide. `tools/mptest.js --proef` kijkt na dat de host en de tweede gast een losse speer van de gast zien en dat hij weer weg is als de gast hem opraapt.
- **Rondes:** ronde 1 heeft `start` vijanden, elke ronde `erbij` meer (met een puntenbudget als niet alles aan staat),
  getrokken uit de gekozen soorten met een aandeel per rol en kaart, maxima en een knikkerzak (zie
  `notities/survival-trekking.md`). Ze druppelen binnen over een paar seconden, niet allemaal tegelijk. Tussen twee rondes `pauze`
  seconden met "Round N" in beeld; dan raap je je speren op.
- **Waar ze vandaan komen:** dieren (slangen, schorpioen, hyena) alleen van de zijkant, over de grond. Mensen uit
  de deuren: beneden uit de deurgaten (`STAD_DEUR`), boven uit nieuwe deuren op de galerij (twee per huis, 401), en uit een
  deur hoog in het middenhuis met een klein balkon (optie B, alleen kruisboogschutters, hooguit 2 tegelijk; niet te bereiken,
  wel met een worp te raken). Boven staan er hooguit 5 tegelijk; daarna komen ze beneden. Een deur slaat open, de vijand stapt
  eruit, de deur valt dicht met een klap (met geluid). Een vijand blijft op zijn niveau (regel: geen treden). Zie de mockup
  `mockups/pve-map.png`.
- **Geen executies:** een executie bevriest het beeld, en dat kan niet als de ander doorspeelt. In Co-op is de executie uit,
  ook de sluipaanval met de regie.
- **De kit:** de gewone kit plus stof in de ogen (gebukt F vasthouden, 8 s afkoeling, `STOF.koel`), net als in de levels.
  Wat je erbij krijgt koop je in de winkel (sinds 26-12-2026 is dit de standaard in het hele spel).
- **Levens:** 3 per speler, met een health-balk. Een kalebas geeft er een terug.
- **Tonnen:** elke ronde een ton op een willekeurige bereikbare plek (straat, galerij, de daken van de lage huizen, de
  kramen). Wat erin zit komt uit een knikkerzak: 20 knikkers, `kalebas`% kalebassen en de rest goud (3 voor wie hem breekt).
  Is de zak leeg, dan wordt hij opnieuw gevuld. Zo komt het percentage echt uit, zonder lange droge reeksen.
- **Lijken (16-11-2026):** een dode vijand is na `MPC.lijkWeg` (5) seconden weg, met een wolkje stof (`mpcLijkStap` bij de
  host, `mpcLijkWolk`); de gast volgt de lijst van de host en zet dan ook een wolkje. `tools/mptest.js --stokken host,gast
  --soorten bandiet` kijkt na dat het lijk bij allebei binnen 6 s weg is.
- **Dood en revive:** wie doodgaat blijft als lijk liggen, de camera volgt de teamgenoot, bovenin "Waiting for revive".
  20 s na de dood komt er een revive-ton (met de letters REVIVE erop, drie treffers). Wie hem breekt en het symbool pakt,
  revivet de ander: die staat op naast hem met 1 leven. Zijn allebei dood, dan is het game over.
- **Het wapenrek:** een rek midden in het level met `rek` speren. Je draagt er hooguit 2 (1 in de hand, 1 op de rug),
  3 met het extra slot uit de winkel. Een speer uit het rek komt niet terug. Na elke winkel is het rek weer vol en heeft
  ieder zijn speren terug.
- **Punten (teamtotaal):** slang, schorpioen, hyena, Jasusi 10; bandiet, zweepman 15; kooiman, kruisboog 20;
  schildbandiet 25; Reinier 150 (zie "Reinier in Survival"). De moeilijke versie 5 extra. Een multikill 10 extra per kill in de reeks van een speler (ieder zijn eigen reeks, zie `notities/multikill.md`).
- **Eindscherm:** alleen het team: score, de ronde waarin het eindigde, tijd. Een highscore op het apparaat, per keuze van
  vijanden, en solo apart van een team (`amir.coopBest.solo.`, in de episode `.solo` achter de sleutel). Logt de speler
  (tester of designer), dan komt de high score van Survival uit de Sheet, per team en solo op je naam (zie
  `notities/highscores.md`); de lokale is dan alleen het vangnet zonder verbinding, met "(this device)". De regel eronder
  zegt altijd waar je staat (`mpcHighRegel`): **New high score!** (met de vorige erbij), gelijk, de high score die blijft
  staan, of nog geen. In een episode telt de high score alleen als je hem uitspeelt; game over zegt dat ook. Solo staat er
  Score in plaats van Team score en geen "both press".
- **Eerst de val, dan het eindscherm:** is iedereen dood (en komt er geen revive), dan wacht `mpcDodenStap` tot de val
  (NEER) uitgespeeld is, plus `NEER.scherm` en `MPC.eindRust` (`mpcEindWacht`, `C.eindOm`). Solo telt het vanaf hoe ver
  de eigen val is (in een ravijn ligt hij meteen), met een team de langste val.

## De winkel en de economie (stuk 3, de afspraak; gebouwd)

- Na elke `winkelNa` rondes (zodra de laatste vijand dood is) gaan allebei met een fade naar de binnenkamer van de winkel
  (`binnen` met `winkel`). Wie dood was staat daar gratis weer op. Ieder doet E bij de toonbank en krijgt zijn eigen
  winkelscherm. Verder gaat het als allebei **Ready** drukken.
- **Goud:** het goud van een kill wordt gedeeld, ieder de helft: per persoon 1 voor een dier, 2 voor een mens, 3 voor een
  schildbandiet of kruisboog. Plus 5 per persoon per overleefde ronde (9 in ronde 1 tot en met 3). Ieder heeft zijn eigen beurs, en **Give 5 gold**
  geeft je teamgenoot 5 van jouw goud.
- **De prijslijst** (per speler):

| artikel | prijs | hoe vaak |
| --- | --- | --- |
| Kalebas | 5 | tot je levens vol zijn |
| Nieuwe speer | 10 | tot je slots vol zijn |
| Gif | 25 | per speer |
| Full Circle (de draaislag op een open vijand, ook verblind door het stof) | gratis, de basis van de speer | altijd |
| Full Circle: meer schade (1,5 en ver terug, zoals Crushing Circle) | 40, 50 of 60 | 1 keer |
| Full Circle: rondom (raakt iedereen om je heen, ook achter je, en 0,4 s onkwetsbaar erna) | 40, 50 of 60 | 1 keer |
| Full Circle: opportunist (een wankelende vijand telt als open, dan alleen hij, eens per 3 s) | 40, 50 of 60 | 1 keer |
| Ground slam (de basis van de stokken: 0,5 op hooguit 2) | gratis | altijd |
| Ground slam: heavier (1, tot 3) / wide quake (iedereen) / shockwave (1,6 keer terug) | 40, 50 of 60 | elk 1 keer |
| Heavy Iron Torch (alleen Torch: tik 1, klap 2,5, ernaast 1) | 40 | 1 keer, niet samen met Ilúvatar torch |
| Ilúvatar torch (alleen Torch: kills winnen levens, `ILUVATAR`) | 40 | 1 keer, niet samen met Heavy Iron Torch |
| Shoulder slam (de basis van de fakkel) | gratis | altijd |
| Shoulder slam: strong shoulders (4 op een kluitje) / both shoulders (twee charges) / momentum | 40, 50 of 60 | elk 1 keer |
| Extra speerslot (een 2e reserve) | 45 | 1 keer |
| Extra leven, permanent | 60, dan 90, dan 120 | 3 keer |
| Give 5 gold | 5 | onbeperkt |

  De upgrades van een basisbeweging (reeks `fc`, `gk` of `stoot`) kosten in elke volgorde 40, dan 50, dan 60 (`MPC_KIT_PRIJS`,
  sinds 4-12-2026; zie "de kit" in `notities/combo.md` en `notities/stokken.md`). De upgrades van Full Circle mogen samen
  (bij de talents van vroeger was het een keuze). Rondom is nieuw:
  Wide Circle raakt alleen voor je, dus rondom vraagt een eigen raakzone.
- Afgewezen: de Ankh, planken voor een deur en de gouden speerpunt.

## Co-op Survival: hoe het gebouwd is

Het blok `// ---- multiplayer: Co-op Survival ... ----` in de HTML, na de lobby.

**Afspraak (22-11-2026): een status of animatie op een vijand is op elk scherm te zien.** Wat een speler een vijand aandoet
(stof in de ogen, een stun, gif, prooi, wankelen, opwippen, de draaislag) moet bij iedereen hetzelfde staan. De regel: zet
een status altijd bij de host, als veld op de vijand, en laat de stand (`mpcStandZend`) hem naar de rest brengen. Een gast
zet niets op zijn eigen kopie: hij stuurt een bericht naar de host (zoals `mh` voor een treffer en `stofR` voor het stof,
`mpcStofVanGast`) en speelt lokaal alleen beeld en geluid af. En een klok die zo'n status laat aflopen hoort niet achter een
vlag van de host zelf (zijn wapen, zijn level): de stun van de stokken telde eerst alleen af als de host ook stokken had,
en dan bleef een bandiet van een gast voor altijd staan. Een nieuw veld begint niet met `mp` of `_`, want die gaan niet mee.

- **De host denkt, de gast tekent.** De update-functies van de vijanden (`updateSnakes`, `updateBandieten` en de rest, met
  `updateFosforSlangen`) zijn omwikkeld met `mpcUpdate`. Bij de gast doen ze niets. Bij de host splitst
  de wikkel de lijst in wie achter de host aan zit en wie achter de gast (`mpcDoel`: de dichtstbijzijnde levende Amir, met
  een marge `MPC.wissel` zodat hij niet heen en weer wisselt), draait de functie voor de eerste groep gewoon en voor de tweede
  met de stand van de gast in `world`, `ph`, `dead`, `invuln`, `lives`, `facing`, `duckT`, `duckShare` (`mpcWisselIn`/`Uit`).
  Zo gaat dezelfde AI achter de gast aan zonder dat er een regel AI veranderd is. Roept een vijand in die tweede ronde
  `hurtPlayer` aan (een slag in de update, zoals de zweepman en de schildbandiet), dan gaat dat als `au2` naar de gast; schrijft
  hij levens rechtstreeks (de fosfor), dan gaat het verschil.
- **De stand over de lijn** (`mpcStandZend`, `MPC.hz` keer per seconde, over het snelle kanaal van `notities/pvp.md`): per
  lijst (`MPC_LIJSTEN`) de id's in volgorde, en per vijand alleen de velden die veranderd zijn sinds het laatste bericht dat de
  gast bevestigde. De gast stuurt in zijn `s` het hoogste volgnummer `ak` dat hij kreeg (`pvp.vAk` bij de host); elk veld
  onthoudt in welk bericht het het laatst veranderde (`mpSeq`). Zo maakt een weggevallen bericht niets uit: het volgende
  draagt het mee. Een kogel gaat mee tot hij bevestigd is, een lege lijst ook (`leegQ`). Over het betrouwbare kanaal (het
  relais) is "bevestigd" gewoon het vorige bericht. Elke `MPC.sleutel` seconde alles. Een veld is een getal op twee decimalen,
  een tekst, of een object dat JSON wil (een kring zoals `groep` van de fosfor, een plaatje of een groot brok gaat niet mee,
  `mpcWaarde`). De gast zet elk bericht in de speelbuffer (`pvpNetIn`) en bouwt zijn lijsten op als het aan de beurt
  is (`mpcStandLees`, vanuit `mpcVolgStap`); daarna staat elke vijand tussen dat bericht en het volgende in (`mpX0`). Naast `x` schuift
  hij ook de hoogte ertussen (`MPC_TUSSEN`: `base`, `air`, `fall`, in `mpV0`), anders liep een sprong of lift in stappen van 20 Hz.
  Het zendtempo loopt door (`zendT += 1/hz`) in plaats van terug te springen, zodat een host op 25 fps toch 20 Hz haalt
  in plaats van 12,5 (27-11-2026). Geprobeerd en weer weggehaald: de buffer de echte gaten tussen berichten laten meetellen.
  Dat maakte het beeld 40 tot 50 ms later en `tools/mptest.js --hostfps 25,30` toonde geen winst (de afwijking schommelt per
  run van 0,5 tot 5 px, ook in de oude code). Kogels, dolken en gif (`los` in `MPC_LIJSTEN`) komen een keer over en vliegen daarna bij de gast
  zelf, zodat ze hem ook raken; komt er een bij hem neer, dan komt hij niet terug (`losWeg`). Wat in `bavKlok` rekent
  (`fcOpenTot`) schuift bij de gast mee met het verschil tussen de klokken, want zijn eigen `bavKlok` meet ook de tik
  van zijn speer.
- **Wie raakt wie.** Het tekenblok van de gast tekent de vijanden met de gewone code, en die kijkt ook of een vijand de gast
  raakt (zoals in PvP beslist het slachtoffer). De hit-functies (`enemyTakeHit`, `hitBandiet`, `hitSchildman`, ...,
  `MPC_HIT`) zijn bij de gast een doorgeefluik (`mpcHitDoor`): ze sturen `mh` met de lijst en de id, hooguit een
  keer per `MPC.dubbel`. Zelf doen ze alleen wat de gast meteen moet voelen (`pvpRaakLokaal`): een witte flits, het geluid
  van een speer in vlees en een korte hitstop; de schade komt van de host. De host roept de echte functie aan met de stand van de gast in de globalen
  (`mpcTrefferVanGast`), voor een slang of schorpioen de uitgeschreven dood uit het tekenblok (`mpcInlineDood`).
  Bij de schildbandiet voorspelt de gast het uit de stand die hij al heeft (`schbRaakLokaal`): de houtklap per stand lager,
  de breuk, splinters, stof, schok, afketsen op zijn dekking en de Shield Piercer; zonder schild het vleesgeluid.
- **Het stokblok van een gast.** De gast stuurt in zijn `s` mee of zijn blok op staat (`bk`). Slaat een bandiet naar hem,
  dan beslist de host bij de klap zelf (`mpcBlokGastVangt`): geen doorschuif, hij kaatst terug (tegen zijn looprichting in) en
  de gast krijgt `blokH` voor het gevoel en de counter, als hij het niet al zelf ving. Vroeger wachtte de host op `blokG`, en
  dat kwam pas als de bandiet al door de gast heen geschoven was.
- **Elkaar niet raken:** `pvpTeken` tekent in Co-op alleen de ander (met een groen pijltje) en stopt voor zijn speer en de
  treffers.
- **Samen beginnen** (`mpLaadVast`, `mpLaadLos`, `mpLaadReset`): een potje (Co-op, de Co-op episode, elk level daarvan,
  en het Duel) begint pas als elke laptop geladen is. Tot dan blijft bij iedereen het laadscherm staan met "Waiting for your
  teammate..." (laadStap vraagt het na het laden en bakken); een gast die klaar is stuurt `geladen`, de host telt
  (`pvp.geladen`) en stuurt `los` als hij zelf en elke gast klaar zijn, dan gaat het laadscherm overal tegelijk weg. Vroeger
  wachtte alleen ronde 1 (`cklaar`), en liep wie eerst geladen was al rond. Tijdens het laden stuurt ieder `hb`, anders
  verbreekt `PVP.stilte` het potje. `tools/mptest.js` houdt bij de start de laatste gast kunstmatig aan het laden en kijkt
  dat de host wacht.
- **De rondes** (`mpcHostStap`, alleen de host): dan `wacht` (de pauze, met "Round N in .. s") en `golf`: de rij uit
  `mpcRonde` druppelt binnen, `mpcTussen(ronde)` seconden uit elkaar en hooguit `mpcTegelijk(ronde)` tegelijk (het blok Scaling in
  de lobby, `MPC_SCHAAL`; standaard 1,5 s en 10, zoals het altijd was). De presets raken Scaling niet. Op is de ronde als de rij
  leeg is en er niemand met `mpSoort` meer leeft (`mpcLevend`, `mpcLeeft`).
- **Waar ze vandaan komen** (`mpcSpawn`): dieren op de rand (rechts `cliffAt().wall - 220`, links `endWall() + 220`), mensen uit
  een deur van `MPC_DEUREN`. De deuren zijn het systeem van `STAD_DEUR`: `stadDeurenAlle` en `stadDeurenBoven` zijn omwikkeld
  zodat er in Co-op een houten deur hangt en op de galerij een deur staat in plaats van het raam, en `mpcDeurOpen` zet de
  staat die `stadDeurUpdate` openzwaait; na `MPC.deurOpen` valt hij dicht met `deurSlamSpeel` (`mpcDeurStap`). Boven (galerij
  en balkon) hooguit `MPC.boven`, alleen voor de soorten van `STAD_DEUR.bovenSoorten`. De kruisboog kiest zes op de tien keer
  het balkon (hooguit `MPC.balkon` daar): de nis van `balkon: 'nis'` op de tweede verdieping van het middenhuis (`mpcBalkonMaat`).
- **De soorten** (`mpcMaak`): slangen makkelijk de zandslang, moeilijk zwart, knock of een groep fosfor, elk een derde uit een
  knikkerzak (`slangvorm`), of de vorm van een amulet (`sp.vorm`, zie `notities/survival-trekking.md`);
  de bandiet moeilijk is de elite-garde met `MPC.elite.hp` levens en een dolk; de kooiman heeft een versie (aan of uit
  in de lobby, sinds 20-12-2026; een bewaarde Easy, Hard of Both wordt On in `mpLaadInst`): de standaard-kooiman van Test 109 (`kooiKapotZet`: zijn kooi breekt, hij fluit bandieten erbij; Tom, 20-12-2026; de rol,
  het breken door een gast en het wrak over de lijn: notities/kooiman-bang.md, `tools/mptest.js --kooiman`), zonder
  bevroren opening (`vogelGedaan`), want een freeze kan niet als de ander doorspeelt.
- **Geen executies:** `exeKans` geeft in Co-op altijd false. De sluipaanval staat uit omdat het level geen `sneak` heeft.
- **Tonnen** (`mpcTonNieuw`, `MPC_TONPLEK`): bij het begin van elke ronde een op een vrije plek, bij allebei met dezelfde id
  (`ton`). Een treffer van de gast gaat naar de host (`tonH`, de omwikkelde `tonRaak`), de host telt en stuurt elke treffer
  terug voor het beeld (`tonR`). Breekt hij, dan krijgt wie brak een knikker uit de zak (`mpcKnikker`, `buit`). De kalebas
  gaat in je zak (Q), het goud in `pvp.coop.goud` (ieder zijn eigen, in de HUD). Is je tas vol (`invVol`), dan valt de kalebas
  op de grond bij de ton, net als een kalebas uit de kist van Reinier die niet past (`LOS_KAL`, `losKalebasVal`, de berichten
  `lkal` en `lkalPak`): een teamgenoot met plek kan hem pakken, hij ligt de rest van de ronde en in de volgende ronde nog
  `LOS_KAL.na` (10) s, dan is hij weg. De tas gaat zo nooit over de plekken die je kocht (02-12-2026; eerder kreeg je er een
  plek bij). `tools/mptest.js --loskalebas --spelers 2` kijkt het na.
- **Dood en revive:** wie dood is ligt (`mpcLig`, het plaatje plat om zijn voeten, want het spel heeft geen doodspose; op een
  galerij, dak of trapbalkon ligt hij `MPC_LIG_TIL` hoger, op de vloer in plaats van half door de planken, `mpcLigHoog`), het
  dood-scherm komt niet, en de camera volgt de ander (`mpCoopCam`, in de hoofdlus de eerste keus van de camera, met `camVast`
  uit: anders zette de meekijkende camera hem elk beeld terug op het lijk en schudde het beeld). Sinds 31-12-2026 volgt ook de hoogte de ander
  (`mpcKijkHoogte`, `camHoogte`): staat hij op een dak en lig jij op straat, dan kijk je op zijn hoogte; zijn sprongen hupt het beeld niet mee. Pijl links en rechts (ook de
  stick op een telefoon) wisselen tussen je eigen lichaam en elke levende teamgenoot (`mpcKijkStap`, `mpcKijkNu`,
  `pvp.coop.kijk`); zonder keuze de dichtstbijzijnde, en onder de banner staat naar wie je kijkt (`#mpkijk`). Staat de teamgenoot ver weg of in een
  andere kamer (een huis of de winkel in, die liggen ver van de straat), dan schuift de camera niet door de lege wereld maar
  gaat het beeld even op zwart en staat hij daarna bij hem (`MPC_KIJK_FADE`, `mpcKijkCam`, `mpcKijkFadeTeken`); in een huis klemt
  de camera op de kamer van de teamgenoot, niet op die van het lijk. Op straat komt de camera van een dode niet voorbij de rand
  (`randCam`; op verzoek, 20-12-2026: wie meekeek met een teamgenoot vlak voor de grens van Ishmul zag de Water Court,
  `tools/mptest.js --doodzicht --spelers 2`). Na `MPC.reviveNa`
  zet de host een revive-ton (drie treffers, "REVIVE" erop, `mpCoopTeken`) bij de levende; breekt hij, dan valt het symbool
  (`sym`), en wie het aanraakt (`mpcSymboolStap`) laat de ander naast zich opstaan met 1 leven (`symPak`, `mpcOpstaan`).
  Allebei dood: `mpcEinde`.
- **Het wapenrek:** een `wapenrekken` in het midden met `rek` speren, en `rugMax: 1`. Wie er een pakt meldt de nieuwe stand
  (`rek`). "Na elke winkel weer vol" komt met stuk 3.
- **Punten en einde:** de host ziet een kill aan een vijand die leefde en nu niet meer (`mpcKillKijk`), telt `MPC.punten`
  plus de reeks (`mpcKill`, met "Double Kill" in beeld) en stuurt de stand mee (`cs`). Het eindscherm (`#mpeind`,
  `mpcEindToon`) met de beste score per keuze van vijanden in localStorage (`mpcEindSleutel`). R bij allebei: opnieuw
  (`mpCoopOpnieuw`, `cnieuw`); Escape: de lobby. Midden in Survival start R van de host (solo of samen) het potje meteen
  opnieuw voor iedereen; een gast krijgt "Only the host can restart". De Co-op episode houdt R alleen na het einde.

### De host klikt weg (gebouwd, 19-11-2026)

De lus van het spel hangt aan `requestAnimationFrame`, en dat zet de browser stil zodra het tabblad verborgen is (ander
tabblad, venster geminimaliseerd of helemaal bedekt). In Co-op denkt de host voor de vijanden en de rondes, dus dan stond
het spel voor iedereen stil. Nu tikt er bij de host een kleine Web Worker (`ACHTER`, `achterZet`, `achterTik`; zijn timers
remt de browser niet af, anders dan `setTimeout` op de pagina) 30 keer per seconde, en zolang de pagina verborgen is draait
elke tik een beeld van de lus. Komt de host terug, dan neemt `requestAnimationFrame` het weer over. `lusVraag` (en
`lusRaf`) zorgt dat er altijd hooguit een beeld aangevraagd is, anders liepen er na terugkomst twee lussen naast elkaar.
Alleen de host van Co-op (Survival en de episode); een gast die wegklikt staat zelf nog stil, en speelt de rest gewoon door.
Ook het geluid van de host loopt door. De verbinding valt in geen van beide gevallen weg: de ping (`pvpNetStart`) houdt
`PVP.stilte` op afstand. Gemeten in Chromium met een nagebootst verborgen tabblad (geen `requestAnimationFrame`): 30
beelden per seconde, en na terugkomst één lus.

**De ping liep op als de host wegklikte (gerepareerd, 20-11-2026).** De worker tikte 30 keer per seconde, ook als het vorige
beeld nog niet klaar was. Op de achtergrond duurt een beeld langer, dus de tikken stapelden zich op in de wachtrij van de
pagina, en een ping van de gast stond achter al die tikken: de ping bij de gast liep op tot 5000 ms en verder (nagemeten:
15.000 ms na 25 s weg). Nu stuurt de worker pas een nieuwe tik als `achterTik` de vorige beantwoord heeft (een bericht
terug na het beeld). Nagemeten in Chromium onder xvfb (het venster van de host bedekt en `document.hidden`): de ping
blijft rond 40 tot 100 ms, de host draait 26 beelden per seconde. Een gast die wegklikt had dit niet: zijn lus staat
stil en de ping wordt meteen beantwoord.

### Terugkomen na een refresh (gebouwd, 30-11-2026)

Op verzoek van de opdrachtgever: ververst een gast zijn tabblad midden in Co-op (Survival of een Co-op episode), dan kan hij
terug in hetzelfde potje en speelt hij verder. Alles staat in de sectie "multiplayer: terugkomen na een refresh" (`MP_TERUG`).

- **Het token.** Bij `welkom` geeft de host elke gast een token (`pvp.tokens[p]`) en de code. De gast bewaart elke seconde
  (`mpTerugBewaar`, vanuit `mpCoopStap`) in localStorage (`amir.mpterug`) de code, het token, het potje (`pvp.run`, dat de
  host bij elk nieuw potje kiest en met `cs` als `ri` meestuurt) en zijn eigen spullen. Die kent de host niet: goud, `koop`,
  de tas (kalebassen, gif, Silver Pride, de veren, de spullen van Kivuli en hun slots), de rug met speren en zijn levens,
  en zijn speren die in de wereld liggen (`mpTerugLigt`: de losse speren, en de speer uit zijn hand als die geworpen is, in
  de grond, in de lucht of in een ravijn, dan waar hij terug zou komen). Die liggen na het terugkomen weer op dezelfde plek,
  met een lege hand als hij er toen ook geen had, en E raapt ze op.
- **De knop.** Na de refresh staat in het hoofdmenu **Rejoin Co-op** met de code (`btnterug`, `mpTerugKnop`), zolang de stand
  jonger is dan `MP_TERUG.geldig` (15 minuten). Die belt de host zoals Join, met het token als metadata van PeerJS of in
  `relayHallo` via het relais.
- **De host.** Valt een gast weg in Co-op, dan houdt de host zijn plek vast (`pvp.terugPlek`: broek, naam, wapen) en meldt
  hij de code. Is er niemand meer, dan speelt de host alleen door in plaats van naar het menu te gaan, zodat de ander terug
  kan (Escape brengt hem naar de lobby). Belt iemand met een token dat klopt, dan krijgt hij zijn slot terug (`mpTerugAan`):
  `welkom` met `terug`, de broeken, wapens en namen van de anderen, `terugIn` naar de andere gasten, en `herin` met de regels,
  het level van de episode, de ronde, de score, de versie van de map, Kivuli in het level en of iedereen in de winkel staat.
  Merkte de host de refresh nog niet (dat duurt tot `PVP.stilte`), dan gaat de oude lijn stil weg. Een onbekend token, of
  een potje dat uit is, wordt geweigerd met `vol`.
- **De gast.** `mpTerugStart` laadt het potje zoals het nu staat. Na het laden stuurt de host meteen `los` (hij laadt zelf
  niet meer), en dan zet `mpTerugNaLos` de spullen terug (alleen als `run` klopt: een ander potje begint gewoon), zet hem
  naast een levende teamgenoot (`mpEpNaast`; zijn plek komt uit `nu`, niet via `pvpAnderen`, dat een beeld achterloopt) en laat hem 2 seconden onkwetsbaar. Was hij dood bij de refresh, dan ligt hij
  weer neer en loopt de revive zoals altijd (geen gratis leven door te verversen).
- **Zelf weggaan** (sinds 26-12-2026, `mpGastAlleen`, `mpGastUit`): gaat een gast midden in Co-op naar het menu (in de pauze heet de
  knop bij hem **Leave the game (you can rejoin)**), dan gaat hij alleen weg. De rest speelt door zoals bij een weggevallen lijn, en zijn
  stand blijft staan, dus Rejoin Co-op brengt hem terug. Alleen de host en de designer (`dsvEinde`) stoppen het voor iedereen. Leave in
  de lobby (`pvpStop`) gooit de stand wel weg. De host zelf kan niet terug: hij is het potje.
- **Niet terug.** Een half bezoek aan Kivuli. Een geopende
  kist en het wapenrek ziet de teruggekomen gast zoals het level begon, de host beslist er wel over.

Testen: `node tools/mptest.js --terug --spelers 2` (de gast ververst echt zijn pagina, eerst terwijl de host de oude lijn
nog heeft, met zijn speer in de grond en een tweede los verderop, dan nadat de host hem kwijt was; daarna een verkeerd token en Escape).

### De versies van de map (dag, avond, nacht, diepe nacht, Clear night)

Ishmul en The Raid hebben er elk vier (op verzoek, 08-12-2026, `MPC_KAARTEN.<map>.versies`): **overdag**, de **avond**, de
**diepe nacht** en **Clear night** (`maan`), de heldere maannacht (zie "de stad bij nacht" in `notities/stad.md`). De gewone
nacht met fakkels (`nacht`) niet: die werd op het witte zand van Ishmul grauw. Ishmul gebruikt de uitzichten van de stad
(`stad_dag`, `stad_avond`, `stad_diepnacht`, `stad_maan`), met in de diepe nacht de fakkels van `MPC_KAARTEN.ishmul.fakkels`.
The Raid heeft een eigen uitzicht per tijd (`lagen` in `MPC_KAARTEN.raid`): `raid_dag`, `avond`, `raid_donker` en `raid_maan`,
alle vier de savanne van `avond` (de panelen) in een andere lucht en ander licht; `raid_donker` heeft `gaten` zoals de diepe
nacht van de stad. Het dorpslicht (`DORP`) volgt de tijd met `dorp` in het uitzicht (`dorpTijd`): overdag geen ramen en geen
lichtrand, 's nachts geen slagschaduw en een gloed om de ramen (die ook een gat in de diepe nacht slaat), en bij Clear night
een koele lichtrand van de maan (`randKleur`). Clear night staat in de lobby als **Clear night (Ishmul, The Raid)** en hoort
alleen bij die twee (`MPC_VERSIE.alleen`): op The Dye Yard doet hij niet mee, ook niet als hij aangevinkt staat. Van de vaste
versies van een map telt wat er in de lobby aan staat (de diepe nacht staat standaard uit); staat er geen aan, dan de eerste
(overdag). Clear night heeft in Ishmul geen fakkels aan de muren (niet in `MPC_VERSIE.fakkel`); The Raid heeft de fakkels van
het level in elke versie. De stadswacht groet overdag met `groet`, anders met `groet_avond`.

The Dye Yard heeft in Co-op vier versies (`MPC_VERSIE`): de **dag** (`stad_dag`, blauwe lucht en zon, geen fakkels), de **avond** zoals hij altijd was (`stad_avond`, geen fakkels),
de **nacht** (`stad_nacht`) met acht fakkels, en de **diepe nacht** (`stad_diepnacht`) met dezelfde fakkels, waar het
donker echt donker is en alleen de fakkels en de ramen er licht in snijden (`donkerGatenNa`, zie `notities/fakkel.md`).

- **De lobby:** onder "Time of day" vinkt de host aan welke versies meedoen (`pvp.inst.coop.licht`, bewaard in `amir.mp`).
  Standaard staan de dag, de avond en de nacht aan en de diepe nacht uit (`MPC_VERSIE.standaard`), want die is echt
  zwaarder. De laatste die aan staat kun je niet uitvinken. Staat er maar een aan, dan wisselt de map niet.
- **Kiezen:** de host kiest bij de start (`mpCoopStart`, ook na R) een willekeurige uit de aangevinkte (`mpcVersieKies`, `mpcVersiesAan`). Een andere dan de huidige komt
  nooit meer midden op straat: op weg naar de winkel beslist de host al welke versie het na de winkel is
  (`mpcVersieNaWinkel`: een andere als er sinds de vorige wissel `MPC_VERSIE.elke` rondes gespeeld zijn, bijgehouden in
  `C.versieRonde`), stuurt hem mee in het bericht `winkel` (`v`), en iedereen zet hem zelf in `mpcWinkelUit`
  (`C.winkelVersie`). Binnen zie je de lucht niet, dus wie naar buiten komt staat meteen in de nieuwe tijd. Alleen met
  `winkelNa: 0` (geen winkel) wisselt het nog aan het begin van ronde 4, 7, 10 enzovoort (in `mpcHostStap`).
- **Het uitzicht vooraf klaar (`VW`, `vwStap`):** een andere versie betekent dat alles in de verte (wolken, paleis, huizenrijen, de hof
  van Kofara) in een nieuwe kleur gebakken wordt. Dat gebeurde in een of twee beelden (0,7 seconde in Ishmul, testlog 29-12-2026).
  Nu kiest de host in Ishmul en Kofara de versie al zodra de ronde voor de wissel klaar is (`vwKies`, `C.volgVersie`; `mpcVersieWissel`
  gebruikt hem) en krijgen de gasten hem met `cs` (`nv`). Tijdens de winkel en de pauze tekent `vwStap` om de `VW.elke` beelden de
  verte in een leeg vak met het nieuwe uitzicht en stopt na een gebakken ding (`vwKlaar`). Wat maar een plek heeft (`stadStroken`,
  `stadVerteStrook`, `vhaBak`) ligt tot de wissel in `VW.set`; `vwNeem` zet het neer. Bak je iets nieuws voor de verte, geef het dan
  terug via `stadGebakken` of `vwKlaar`, anders hapert het weer bij de wissel. The Raid heeft geen stad in de verte en doet niet mee.
  `VW.aan = false` geeft de oude weg. Gemeten hier: het langste beeld bij de wissel in Ishmul van 315 naar 49 ms, in Kofara van 163
  naar 16 ms, het beeld gelijk op de pixel. Test: `node tools/uitzicht_vooraf_test.js [ishmul|dye|toren]`.
- **Sync:** `mpcVersieWissel` stuurt `{t: 'cv', v}` naar de gasten; ook elke `cs` draagt `v`, zodat een gast die er een
  mist hem binnen een seconde toch heeft. Een gast begint op de avond tot de host het zegt.
- **De fakkels hangen aan de muren:** per gevel een deel van de muur (van links naar rechts) en een hoogte in Amir
  (`MPC_VERSIE.fakkels`): naast de deuren beneden, op de galerij naast de ramen van de lage huizen en naast het balkon
  van het middenhuis, nooit in een steeg. De x van een gevel schuift mee met de schaal (`stadGevelX`), dus
  `mpcFakkelsStap` zet ze opnieuw uit `stadGevelMaat` als `nowScale()` verandert (elk beeld in `mpCoopStap`).
- **Wisselen tijdens het spel:** alleen `level.lagen` en `level.fakkels`; alles wat van het uitzicht afhangt leest
  `sceneCfg()` per beeld of zit in een cache met de scène in de sleutel. De eerste beelden na een wissel bakken de stad
  opnieuw. De fakkelplaatjes laadt `mpCoopLaad` al vooraf, zodat er geen laadscherm komt.
- **Geluid:** het knetteren van `fakkelGeluid` werkt ook hier; bij een wissel naar de dag of de avond dooft het uit (alleen `MPC_VERSIE.fakkel` heeft fakkels).
- **Testen:** de proef van `tools/mptest.js` kijkt na dat iedereen dezelfde versie heeft en dat ronde 4 bij iedereen een
  andere geeft.

### Anders dan de afspraak

- Op de galerij staat een deur per huis, niet twee: het deursysteem van de stad kent een deur per verdieping per huis (op
  de plek van het raam). Twee vraagt een tweede deurplek in `STAD_DEUR`.
- De elite-garde is niet sneller dan de gewone bandiet; alleen de levens en de dolk zijn anders.

### De lag gemeten (23-11-2026)

`node tools/mptest.js --profiel` meet per venster de beeldtijd, ons eigen JS per beeld, haperingen, de bytes per seconde
over de lijn (per soort bericht) en een CPU-profiel; met `--epkaart 0` of `--epkaart b3` een level van een Co-op episode.
Gemeten in headless Chromium zonder grafische kaart (alles software, drie of twee vensters op vier kernen), dus de
absolute getallen zijn lager dan op een laptop; de verhoudingen zeggen wel iets.

- **Het netwerk is het probleem niet.** De host stuurt met twee gasten zo'n 23 KB/s (per gast `s` 29/s van 290 B en `v`
  14/s van 170 B, en een sleutelbericht van 1 KB per seconde), een gast 4 KB/s.
- **De vijanden zijn het probleem niet.** De AI (ook drie keer per beeld met drie spelers) komt in het profiel niet boven
  de 0,4%. Bijna alle tijd gaat naar het tekenen.
- **De stad is zwaar, de savanne licht.** Met twee vensters: Co-op 1 (savanne) 54 beelden/s, Ambush 1 45, Co-op 3 en Ambush
  4 tot 7 rond de 35, Ishmul 16, The Dye Yard met drie vensters 20. De savanne bakt de verte in een paar platen
  (`vertePlaten`); de stad tekent per beeld de lucht (`verteLucht`, in de A/B zo'n 3 ms) en de verre stad (`stadAchter`,
  zo'n 7 ms, vooral het vullen van drie brede stroken en het paleis over het hele scherm). De stroken worden niet steeds
  opnieuw gebakken (0 keer in 670 beelden, ook met de meekijkende camera).
- **Waar het profiel de tijd neerlegt:** de browser spoelt zijn tekenwerk door op een `restore` of `fillRect` (in
  `drawVoorgrond`, `drawVeg` of de dim van `sceneAchter`), dus die functies staan bovenaan zonder dat ze zelf duur zijn.
  Vergelijk daarom de beeldtijd met een laag uit en aan (een A/B), niet de JS-tijd.
- **Gerepareerd:** `broekBeeld` en `mkLosBeeld` bouwden elke Amir (de outfit, de speer, de lapjes) elk beeld opnieuw op,
  ook als hij nog op hetzelfde animatieframe stond; nu onthoudt het doek waarmee het gevuld is (`BB_MEMO`, `_bbMemo`).
  Niet met gif of de Pathfinder, die veranderen per beeld. Nagemeten: 321 van 321 beelden gelijk aan een vers opgebouwd
  doek. En het naambordje (`mpNaamTeken`) wordt een keer gebakken (`mpNaamBak`) in plaats van elk beeld tekst met een
  omlijning. Samen ruim een beeld per seconde erbij in de meting van The Dye Yard.
- **Lag die met de rondes oploopt (gerepareerd, 23-11-2026):** met drie spelers werd Survival rond ronde 18 traag. Oorzaak:
  `updateScorps` werkt ook het stof en de steentjes van de hele wereld bij (`updateWereldStof`: `wdust`, `grains`, de
  stofstraal), en bij een gast doet de wikkel `mpcUpdate` niets. Bij een gast verdween dus geen wolkje meer: in de meting
  liep `wdust` op van 240 naar 860 in vijf minuten, en elk wolkje werd elk beeld getekend. Bij de host liep het stof met
  schorpioenen in twee of drie groepen juist twee of drie keer zo snel. Nu werkt `mpcStofUpdate` het stof in Co-op een keer
  per beeld bij, bij iedereen, en slaat `updateScorps` het dan over (`wereldStofKlaar`). Nagemeten tot ronde 17: bij de
  gasten blijft `wdust` onder de 15, en de beelden per seconde zakken niet meer weg met de rondes.
  Meten met `node tools/mptest.js --taai --geenwinkel --pauze 2 --killer 6 --groei --duur 420`: `--killer s` laat de host
  een vijand die langer dan s seconden leeft raken (zodat de rondes doorlopen), `--groei` meldt elke 15 s per venster de
  beelden per seconde en de lijsten die groeien, `--ronde N` springt naar ronde N, `--geenwinkel` en `--pauze` versnellen.
- **Nog te doen, als het op een laptop nodig blijkt:** de lucht en de verre stad samen in een plaat bakken zoals de
  savanne, en alleen opnieuw als de camera ver genoeg verschuift. Eerst met F9 op een echte laptop meten of de stad daar
  ook onder de 60 zakt.

### Wat nog kan

- De gast ziet de vijanden een tikje later dan de host (netwerk plus de speelbuffer). Een slag die bij de host nog loopt,
  kan bij de gast al raken of net niet. Op dezelfde wifi valt het niet op; via het relais (15 per seconde) meer. Stap 2
  (drie spelers) is gebouwd; stap 3, een eigen TURN-server, staat in de wacht (zie "Voor wie" hierboven, en "De netcode"
  in `notities/pvp.md`).
- Met drie spelers draait elke update-functie bij de host tot drie keer per beeld (een keer per groep). Een klok in zo'n
  functie die niet per vijand is, loopt dan ook vaker; tot nu toe is daar niets van te merken.
- Een vijand op de galerij die achter een speler op de straat aan zit, blijft boven staan kijken (regel: geen treden). Zo is
  het bedoeld, maar met een ronde die daardoor niet opraakt moet je naar boven.

## De winkel: hoe het gebouwd is

Het blok `// ---- multiplayer: de winkel en de economie van Co-op (stuk 3) ----` in de HTML, na Co-op.

- **De kamer.** Een kamer met diepte ver van de straat (`winkelKamers`, `MPC_KAMERS`; sinds 31-12-2026, zie `notities/kamers.md`, "De standaard per gebouw").
  Het gewone systeem van "binnen" doet de rest: de camera, de muren, E bij de toonbank (`binnenE` opent `winkelUIOpen`).
- **Erheen.** Is de ronde op (`mpcHostStap`) en is het rondenummer een veelvoud van `winkelNa`, dan wacht de host eerst
  `MPC_WINKEL_WEG.wacht` (3 s) op straat (fase `naarWinkel`), stuurt dan `winkel` en roepen allebei `mpcWinkelIn` aan: de fase `winkel` (`C.inWinkel`), wie dood was staat op met 1 leven, de revive-ton en
  het symbool zijn weg, ieder krijgt zijn speren terug (`mpcSperenTerug`) en een trage fade (`stadTrapFade` met `MPC_WINKEL_WEG.fade`, ook terug de straat op) zet
  hem bij de deurkant van de kamer (`MPC_WINKEL_KAMER.plek`, per speler). Zolang de fase `winkel` is, doet `mpcHostStap`
  verder niets.
- **Het winkelscherm.** Hetzelfde `#winkelui`, met de klasse `coop`: de drie dingen met verkopen en terugkopen zijn weg, in
  de plaats komt `#wkcoop`, de prijslijst `MPC_WINKEL` als knoppen (`mpcWinkelToon`, `mpcWinkelNiet` zegt waarom iets niet
  kan, `mpcWinkelKoop` koopt), en de knop **Ready** (`#wkklaar`). Het scherm pauzeert zoals altijd, maar `pvpStap` loopt in
  de pauze door, dus de verbinding blijft leven en de ander speelt gewoon. De banner van Co-op is weg zolang het scherm open is.
- **Ready.** `mpcKlaarDruk` zet het aan of uit en stuurt `wkklaar` naar de ander (die toont "Your teammate is ready"); de host
  telt (`mpcWinkelKlaar`), en zijn het er twee, dan stuurt hij `winkelUit` en roepen allebei `mpcWinkelUit` aan: het scherm
  dicht, het rek weer vol (`rek` uit de lobby), een fade terug naar de startplek, en bij de host de pauze naar de volgende
  ronde (`mpcVolgendeRonde`).
- **Goud.** De host ziet de kill (`mpcKill`) en geeft ieder `MPC.killGoud` (dier 1, mens 2, schildbandiet en kruisboog 3), en
  aan het eind van elke ronde ieder `MPC.rondeGoud` (5; `mpcRondeGoud`: 9 in ronde 1 tot en met 3 van Survival), via `mpcGoudIedereen`: zichzelf meteen, de gast met `cg`. Give 5 gold
  is `geef`. Ieder houdt zijn eigen beurs in `pvp.coop.goud`; die gaat niet over de lijn.
- **De munt bij goud.** Elk goud in Co-op (`mpcGoudErbij`: kills, de kist op de kar van The Heist, een overleefde ronde,
  een schatkist, de kist van Reinier, Give) laat een gouden munt met +n opstijgen, met een cha-ching (`mpcMunt`, `MPC_MUNT`,
  het geluid `mpcMuntGeluid`, vanaf `MPC_MUNT.groot` goud een gloed en een loopje munten). De plek gaat mee als derde
  argument (`{x, h}` in de wereld; in `cg` als `x` en `h`): de gevallen vijand, de kar, de kist; zonder plek stijgt hij
  boven Amir op. Krijgt iedereen het zonder plek (een overleefde ronde, een gehaald level: `{team: true}`, in `cg` als `a`),
  dan stijgt er ook een munt op boven elke teamgenoot. Krijgt alleen een teamgenoot goud (een schatkist die hij opent, Give
  van jou), dan zie je zijn munt ook, met een zachtere cha-ching (`mpcMuntAnder`). Een munt boven een speler volgt hem
  (`mpcMuntSpeler`, de stand uit `pvp.anders`). Getekend na de lichtlaag (`mpcMuntHud`), de projectie naast `goudVliegProj` (`mpcMuntProjZet`). Zo was
  de munt van de oude Bounty van de Pathfinder.
- **De upgrades** staan in `pvp.coop.koop` (ieder de zijne). Full Circle: `fcModus` geeft in Co-op `mpcFcModus`, met
  `basis`, `kracht`, `rond` of `kracht_rond`; het level heeft `combo: true`. `fcKracht` (de 1,5 en de grote terugslag) en
  `fcRondNu` (rondom) lezen `fcSoort`; rondom is een raakzone om Amir heen (`MPC.rond`, in `steekDX`, `steekY`, `steekR`) en
  raakt iedereen een keer, net als Wide Circle (`fcBreedNu`, `slagEen`). Het extra speerslot is `RUG_MAX` plus een, een extra
  leven `pvp.levens` plus een (dat is wat `levensStart` in een potje geeft).
- **De Gris-gris** (`GRISGRIS`, `grisGrisKans`, `grisGrisVang`): het beschermende amulet uit de Sahel, drie trappen in
  `koop.amulet` (10%, 20%, 30% voor 40, 75 en 110 goud). Extra life heeft vier trappen (60, 100, 150 en 300 goud; de HUD heeft zeven hartjes, drie plus vier). Een item met een lijst als `prijs` (Extra life en de Gris-gris)
  telt in `koop[k]` hoe vaak je het kocht, en een lijst als `uitleg` geeft per trap de tekst. `hurtPlayer` gooit de kans na
  de rol, het schild en de stokken: gevangen is de klap er wel (terugduw, `invuln` zodat dezelfde aanval niet elk beeld
  opnieuw gooit), maar zonder leven en zonder rode flits, met een klokje en "Warded" in de banner. Ieder gooit zelf: een
  klap op een gast komt als `au2` bij zijn eigen `hurtPlayer`. De proef (`tools/mptest.js --proef`) koopt hem drie keer bij
  de host en kijkt na dat gevangen geen leven kost en gemist wel.

### Anders dan de afspraak, of zelf ingevuld

- **Kalebas, "tot je levens vol zijn":** een gekochte kalebas is meteen een leven terug, en kan alleen als je levens niet vol
  zijn. Een kalebas uit een ton gaat nog wel in je zak (Q).
- **Gif, "per speer":** het gif gaat in je tas, zoals in de levels (I om het op je speren te smeren), en je hebt er hooguit
  zoveel in je tas als je speerplekken hebt (hand plus rug: 2, of 3 met het extra slot).
- **Speren terug:** bij het binnenkomen van de winkel, niet bij het weggaan, zodat je ziet wat je hebt. Terug krijg je de
  speer in de hand en de gewone plek op de rug; het extra slot vul je zelf (een speer kopen, of van het rek). Wat er nog op
  straat lag (een gegooide speer, ook een van het rek) is weg.
- **Rondom:** de draaislag begint nog steeds met een steek naar een open vijand voor je (`fcOpenDoel`); pas de slag zelf raakt
  rondom.
- Wie dood de winkel in gaat, staat op met 1 leven (de kalebas in de winkel vult de rest).

### Het geheim van de winkel van Duka (easter egg, 21-11-2026)

Op elke Co-op map met zijn winkelkamer: Ishmul, The Raid en sinds 28-12-2026 ook Kofara en The Broken Tower (The Dye Yard). De achterkamer hoort bij
de winkelkamers (`winkelKamers`, notities/kamers.md).

Gevraagd: "een winkel waar je met een geheim trucje achter de toonbank komt en in de achterkamer een kist met goud vindt,
af en toe in Ishmul". Het geheim zit maar in de helft van de winkelbezoeken (op verzoek 20-12-2026; eerder elk bezoek): de host trekt per bezoek een knikker uit `WINKEL.geheim.zak` (1 op 2, `winkelGeheimZak`, `mpcWinkelGeheimKans`) en stuurt het mee in het bericht `winkel` als `g`. Zonder geheim draait Duka zich dat bezoek nooit naar achteren. Zit het erin, dan loopt de marktman maar 1 op 10 keer dat zijn rust om is naar achteren (`achterKans`, dat is gemiddeld eens per 75 s, 8% van de tijd met zijn rug naar je toe). `mpcWinkelIn(g)` zet `winkelGeheimZet` en maakt de kist dicht en vol (`kistReset(true)`: een baaskist van Reinier blijft staan, en een open buitvenster gaat dicht; eerder bleef dat venster in de winkel in beeld, 02-12-2026). De host is de baas over de marktman: hij beslist waar Duka loopt en wanneer hij zich afdraait, en stuurt zijn stand mee in elk standbericht (`dk` in `'v'`, `dukaNetUit`, `dukaNetIn`); een gast laat hem alleen tussen twee berichten verder lopen (`dukaGastStap`), zodat iedereen dezelfde Duka ziet en ieder alleen achter de toonbank komt als die Duka zijn rug toekeert. Eerder liep hij op elke laptop zijn eigen rondje, en zag je een teamgenoot achter de toonbank springen terwijl jouw Duka je aankeek (27-11-2026). Staat de host zelf in de achterkamer, dan loopt Duka bij hem gewoon door. Wordt een gast betrapt, dan speelt die zijn regie alleen bij zich en luistert hij zolang niet naar de host. `tools/mptest.js --proef --winkeleerst --spelers 2` kijkt na dat Duka overal gelijk is. Het trucje (zie "het geheim" in `notities/stad.md`) loopt per speler op zijn eigen laptop. De
achterkamer is `MPC_ACHTERKAMER` (een kamer met diepte zonder deur naar buiten, met een doek terug), met een kist van 30 goud: de
kist van Co-op (`mpcKistE`), dus maar een speler krijgt het goud. `mpcWinkelUit` zet het geheim weer uit.

## Drie spelers: de ster (stap 2 van de netcode)

Co-op is voor twee tot vier spelers (`PVP.max`, 4 sinds 02-12-2026), het Duel voor twee. De host blijft denken voor de vijanden en is het
middelpunt van een ster: hij heeft een verbinding per gast, een gast alleen een naar de host.

- **Slots.** De host is slot 0, de gasten 1 en 2 (het laagste vrije). Wie inbelt terwijl de lobby open is en er plek is,
  krijgt `{t: 'welkom', mij}` en opent pas dan de lobby (`pvpNieuweGast`, `pvpGastErbij`); anders `{t: 'vol', r}` met de
  reden (vol, of het potje loopt al). `pvp.spelers` is wie er meedoet, `pvp.peers` per slot de lijn met zijn snelle kanaal
  en `vAk`, `pvp.nets` per afzender de speelbuffer en de klok, `pvp.anders` per slot de andere Amir (`g` gebufferd voor
  het beeld, `nu` de nieuwste voor de vijanden; `pvpAnderNu(p)`, `pvpAnderen()`).
- **Berichten.** Elk bericht draagt het slot van wie het maakte (`p`). De host zet het zelf op wat binnenkomt (een gast
  spreekt niet voor een ander) en stuurt door wat de andere gast ook moet weten (`MP_DOOR`: de stand `s` over het snelle
  kanaal, de broek, het rek, het opgepakte symbool, Ready in de winkel, R na het einde). Een bericht voor een speler gaat met
  `pvpZendAan(p, o)`: de host rechtstreeks, een gast via de host met `naar` (zo gaan `au2`, `buit` en Give 5 gold naar
  precies die speler). De doorgestuurde stand van de andere gast draagt zijn eigen klok, dus elke afzender heeft een eigen
  speelbuffer; hij loopt een sprong verder achter dan de host (nagemeten: zo'n 320 tegen 210 ms bij 60 ms per sprong).
- **De vijanden.** `mpcDoel` geeft het slot van de dichtstbijzijnde levende speler (met de marge `MPC.wissel`); `mpcUpdate`
  draait de update-functie een keer per groep, de host eerst en dan per gast met diens stand (`mpcWisselIn(p)`). De
  vijandstand gaat als een bericht naar alle gasten; de delta telt vanaf het laagste wat een van hen bevestigde.
- **De revive** (`mpcDodenStap`): per dode een eigen revive-ton (`C.reviveTon[slot]`), bij de levende speler die het dichtst
  bij zijn lijk staat, en een eigen symbool (`C.symbolen`, met `voor`). Met drie spelers staat boven het symbool de kleur van
  wie ermee opstaat. Wie niet meer dood is (of weg) verliest zijn ton en symbool. Game over pas als iedereen dood is. De camera
  van een dode volgt de dichtstbijzijnde levende teamgenoot (`mpCoopCam`), of wie hij met de pijlen kiest.
- **Ready en goud voor iedereen.** De winkel gaat pas dicht als iedereen Ready is (`C.wkKlaar` per slot, de banner zegt
  "1 of 2 teammates ready"), R na game over pas als iedereen R drukte (`mpCoopRematchKijk`), het potje begint pas als iedere
  laptop geladen is (zie "Samen beginnen"). Het goud van een kill en van een ronde krijgt iedereen (`mpcGoudIedereen`). Give 5 gold heeft
  met twee teamgenoten een knop per teamgenoot (`wkc_geef_<slot>`).
- **De derde.** Een derde broekkleur (turkoois) en startplek (`PVP.starts[2]`, -1150, in het midden), en een derde plek in de
  winkelkamer (`MPC_WINKEL_KAMER.plek`).
- **De vierde (gebouwd, 02-12-2026).** Op verzoek van de opdrachtgever, alleen zodat het kan: `PVP.max` 4, een vierde
  startplek per map (`PVP.starts[3]` -1750 in The Dye Yard, tussen het midden en de linkergast; -1300 in Ishmul, naast de
  host voor het huis aan de rivier, buiten de tonplekken), een vierde plek in de winkelkamer (-20840), een vierde standaardoutfit
  (`mk6` met de speer, `mosscleaver` met de stokken) en `klaarStand` die alle gasten telt in plaats van slot 1 en 2. De
  netcode is dezelfde ster; de host stuurt met drie gasten zo'n 35 KB/s. In de lobby zijn de kaartjes smaller zodra er drie
  naast je eigen Amir staan (`#mpteam:has(.mpkaart:nth-child(3))`), anders liep de rij uit de linkerhelft. The Raid had tot
  27-12-2026 maar drie startplekken, zodat de vierde geen plek kreeg; de vierde is nu -3250. Een nieuwe map in `MPC_KAARTEN`
  heeft vier `starts` nodig. Niet gedaan: de balans van de gewone rondes (die groeien niet mee, zie het voorstel voor drie
  man) en een laadscherm met vier Amirs.
- **Testen met vier vensters:** `node tools/mptest.js --vier --cb --kaart raid` (of `dye`, `ishmul`, `heist`; `vierProef`): de vier
  startplekken, iedereen ziet iedereen, in The Raid de spionnen en de prijzen, en verder spelen als de vierde weggaat. De
  andere proeven gaan tot drie vensters.
- **Het relais per sid.** Een gast stuurt naar `/h/<sid>`, de host luistert op `/h/+` en stuurt naar `/g/<sid>`: elke gast
  zijn eigen onderwerp. De host heeft een client voor alle gasten (`pvpRelayConn` met `gedeeld`).
- **Weg.** Gaat een gast weg (Leave, of `PVP.stilte` niets gehoord), dan meldt de host `{t: 'weg', wie}` en spelen de andere
  twee door (in de lobby blijven ze staan); is er niemand meer, dan zoals eerst. Gaat de host weg, dan is het voor iedereen
  uit.

### De teamgenoten linksboven (gebouwd, 30-11-2026)

`MP_TK`, `mpTkStap`, `mpTkPortret`, `mpTkKaart`, `#mptk`, de stand: `zc`, `bc`

Op verzoek van de opdrachtgever: in Co-op (niet solo, niet in het Duel) staat linksboven per teamgenoot een kaartje
(`#mptk`, in `#pvphud`, dus weg in de winkel en boven het laadscherm). Erop:
- **Het portret**: zijn hoofd uit de idle (met de stokken het staande stokframe, net als op de kaart in de lobby, via
  `mpAmirVak` en `broekBeeld` op een eigen doekje), gespiegeld zodat hij naar rechts kijkt, in een ring van zijn broekkleur
  (`MP_NAAM.kleur`). Het knipsel staat in `MP_TK.kop` (x, y en breedte als deel van de breedte van het vak). Het portret wordt
  elke `MP_TK.bak` s opnieuw gebakken, zodat een outfit die nog laadt vanzelf goed komt.
- **Zijn naam** (`mpSpelerNoem`) en **zijn levens** als bolletjes uit zijn stand (`l`, tot `pvp.levens` of meer).
- **Dood**: het portret grijs met een rood kruis en DOWN, of REVIVING als hij zelf terugkomt (`rz`: het hart of de veren in
  zijn tas).
- **Zijn items**: het icoon van Silver Pride en van de veren als hij ze bij zich heeft, met een getal vanaf twee. Daarvoor
  gaan `zhCarry` en `bnCarry` mee in de stand (`zc`, `bc`, alleen als ze er zijn).

`mpTkStap` draait elk beeld vanuit `pvpStap` (en in `pvpStop`, om de kaartjes weg te halen) en raakt het DOM alleen aan als
er iets veranderde (een sleutel per kaartje). Proef: `node tools/mptest.js --teamhud --stokken host --shots map`.

### Anders dan de afspraak, of zelf ingevuld

- **Het Duel blijft een tegen een.** Met drie spelers in de lobby mag Start niet in Duel ("A duel is for two players").
- **Wie dood de revive-ton krijgt:** bij de levende die het dichtst bij het lijk staat, niet bij een vaste speler.
- **Een gast die weggaat:** de rest speelt door. Een nieuwe kan pas weer bij in de lobby, niet midden in een potje.

### Reinier in Survival (gebouwd, 01-12-2026)

N'dondo is de tweede elite en doet mee op dezelfde manier: `MPC_ELITES`, `mpcElites`, `MPC.nando`; zie `notities/nando.md`, "N'dondo in Co-op en Survival".
Sinds 29-12-2026 is hij in Co-op en Survival de versie van N'dondo: Test 4 (`NAN_FIX` bovenop `NAN_TEMPO`). Drie lessen voor elke vijand over de lijn: stuur nooit Infinity (`mpcWaarde` maakt er `null`
van), laat een klok bij de gast zelf doorlopen en stuur alleen bij op een gebeurtenis (`wind`, `ladK`), en laat bij een open moment tellen wat de gast zag toen hij sloeg (`od` in `mh`).

`MPC.reinier`, `mpcReiKnikker(k)`, `mpcAu2Daz`, `reiMijn`, `reiTrekCoopStap`; in de lobby `MP_SOORTEN` met `uit: true` (standaard uit, de eerste
soort die zo begint: `mpStandaard`).

- **Wat hij waard is.** Gerekend op het huidige niveau (Tom, 01-12-2026): een gemiddelde spawn met alles aan is 18,75 punten en
  1,8 goud per persoon. Reinier (14 levens, de dubbele treffers in het strafvenster en in zijn rug, een kap van 2 levens) is
  zo'n 5 spawns. Hij krijgt meer dan dat: 150 punten (`MPC.punten.reinier`) en 15 goud per persoon (`MPC.killGoud.reinier`),
  omdat hij met andere vijanden erbij veel taaier is dan alleen (de gok gaat niet samen met een klap van achteren).
- **Wanneer.** In ronde `vanaf` (6) altijd (opdrachtgever, 02-12-2026), daarna uit een knikkerzak van `knikkers` (6) met
  `raak` (2) per potje (`pvp.coop.eliteZak`, regel 16; ronde 6 trekt niet uit de zak), dus gemiddeld 1 op de 3 rondes (2 op 6, geen vast ritme), hooguit een per ronde, en nooit twee tegelijk (opdrachtgever, 01-12-2026), hoeveel spawns er ook in de ronde
  passen: leeft er nog een (`mpcReiLeeft`), dan trekt `mpcRonde` er geen, en `mpcSpawn` weigert er een tweede als grendel. Hij neemt de plek van `telt` (5) gewone spawns in (`mpcRonde`), op een willekeurige plek
  in de ronde. Hij kiest zijn doel met de aggro, en zijn draaizwaai ontwapent (stap 5 en 7 in `notities/reinier.md`). Alleen Reinier aan telt niet voor Start (`mpKnoppen`). Hij komt uit een benedendeur of van de mensenkant
  (niet in `STAD_DEUR.bovenSoorten`) en loopt op zijn doel af (`st: 'loop'` met `nader`); pas als hij je ziet (binnen
  `REI.zicht`, zo'n 1800 px) rent hij. In Ishmul loopt hij zo een paar seconden, van de verste kant hooguit een halve minuut.
- **Co-op.** De lijst `reinieren` in `MPC_LIJSTEN`, `updateReinieren` door `mpcUpdate`, `hitReinier` door `mpcHitDoor`,
  `reiLaad` in `mpCoopLaad`. `mpcLeeft` kijkt ook naar `st` (Reinier heeft geen `state`). De kap op een gast gaat met `au2`
  en `dz: 1`, zodat de gast ook Dazed op een knie zit.
- **De speer in zijn lijf (`REI.speer`) werkt ook met teamgenoten.** De speer blijft van wie hem gooide: `speerIn.van` is
  zijn slot (0 de host). De worp van een gast komt binnen met de speersoort erbij (`hitReinier(s, 'worp', blauw)`); de host
  beslist of hij blijft steken en zegt het de gast met `reiVast` (die zijn `jav` dan kwijt is, `reiMijn`). Alleen de eigenaar
  krijgt de E en trekt hem eruit (`reiTrekKan`). Een gast telt zijn E zelf (`reiTrekGast`) en meldt `reiTrek`; de host doet
  de 2 schade en de wankel en stuurt `reiUit`: de speer in zijn hand, op zijn rug of bij hem op de grond. Trekt Reinier hem er
  zelf uit of sterft hij, dan landt de speer bij de eigenaar (`reiUit`). Het trekken loopt in Co-op in `reiTrekCoopStap`,
  buiten de update van de host, want die rekent met de stand van het doel en niet van wie trekt.
- **Iedereen ziet de speer en zijn soort.** `speerIn.blauw` gaat mee naar de gasten, en `lijfSpeerCanvas` tekent een
  Pathfinder, Shield Piercer, Ardhi of blauwe speer met `javTeken` op het doek (met `g`, en het vaantje van de Pathfinder),
  geschaald naar het draaibeeld van de gewone speer (`LIJF_SPEER_SOORT`). Dat geldt solo ook: eerst zat er altijd een gewone in.
- **Highscore.** Met Reinier uit blijft de sleutel dezelfde als ervoor (`mpcEindSleutel`, net als de chaser).
- **Nog niet:** schud, hitstop en zijn stem hoort alleen de host; de shove, het stof en het gif werken niet op hem.
  Testen: `node tools/mptest.js --reinier --spelers 2 --kaart ishmul --soorten reinier,slang` (het naderen en de speer van
  een gast: vast, niet voor de host, E, terug in zijn hand, en bij de dood op de grond), en een potje met
  `node tools/mptest.js --spelers 2 --kaart ishmul --soorten reinier,slang --ronde 6 --geenwinkel --taai` (zet
  `MPC.reinier.knikkers` even op 1 om hem zeker te zien).

### Voorstel: zwaardere rondes met drie man (nog niet gebouwd)

Met drie spelers is elke ronde nu even groot als met twee, terwijl er een derde speer, een derde revive en meer goud bij
komt. Het voorstel, in volgorde van belang:

1. **Meer vijanden per ronde:** het aantal uit `mpcRonde` keer 1,5 met drie spelers (naar boven afgerond), zodat ronde 1
   met de standaard 1 vijand er 2 heeft en ronde 5 er 8 in plaats van 5.
2. **Meer tegelijk en sneller binnen:** `MPC.tegelijk` van 10 naar 14 en `MPC.tussen` van 1,5 naar 1,1 s, zodat de extra
   vijanden niet alleen de ronde langer maken maar ook de druk verhogen. `MPC.boven` van 5 naar 6.
3. **Vaker de moeilijke versie:** bij Both 60 in plaats van 50 procent de moeilijke.
4. **De revive duurder:** met drie spelers komt de revive-ton na 25 in plaats van 20 s, want er staan er nog twee rechtop.
5. **Goud gelijk per persoon** (geen verandering): ieder krijgt al evenveel, dus het team krijgt vanzelf anderhalf keer zoveel.

Alles als getallen in `MPC` met een tweede waarde voor drie man (bijvoorbeeld `MPC.drie = { keer: 1.5, tegelijk: 14, ... }`),
zodat het met twee spelers precies blijft zoals nu.

## Kofara, the Broken Tower (gebouwd, 27-12-2026)

`MP_TOREN_LEVEL`, `MPC_KAARTEN.toren`, `torenSpawn`, `MPC_HOLEN`, `mpcNabij`, `MPC_TOREN_TON`, `vasteMaat`, `kofKaart`; in de lobby id `toren`

Klein Kofara (`dye`) met het linkerdeel van Stad 26 erbij. Advies 3 tot 4 spelers (staat in de naam in de lobby), ook te doen met 1 of 2.
De starts, het wapenrek, de hof en de winkel zijn die van klein Kofara: het level is een kopie van `MP_COOP_LEVEL`, en de toren, zijn
galerij, de kraam en de props komen uit `STAD_26`. `kofKaart(id)` is waar voor allebei (Shani, Jeradi, `dcKaart`).

- **Vast beeld** (`BEELDVAST`, `beeldVast`, `beeldHoog`, `beeldDpr`, `beeldVastStap`; 31-12-2026, voor elk level): de wereld is op elk scherm even groot
  (`schaalH` 700), de grenzen liggen overal op dezelfde plek, en het beeld is altijd precies 1536 breed (zo groot was Amir op een gewone laptop voor het vaste beeld; tot de avond van 31-12 was het 1244). De hoogte (`H`) volgt de vorm van het
  scherm, dus er zijn geen balken: op 16:9 is dat 864, een laag venster ziet minder lucht en grond, een hoog scherm meer. Alleen voorbij 2,4
  keer zo breed als hoog of smaller dan 4:3 komt er een donkere rand (`body.vastbeeld`). Niet in de sandbox, de Maker en op een telefoon. Gebruik voor een plek op de pagina `cv.getBoundingClientRect()` gedeeld door
  `cv.width`, nooit `W` als CSS-pixels. Proef: `node tools/beeldvast_test.js`. `vasteMaat` hieronder bepaalt alleen nog hoe groot de wereld van The Broken Tower is.
- **Vaste maat** (`vasteMaat: 700` in het level): huizen en decor schalen anders mee met de vensterhoogte, terwijl spelers en vijanden
  in px over de lijn gaan. Hier rekent `schaalH` op elk scherm met 700 en zoomt de camera het verschil weg (`maatRek`, in `viewBasis`
  en `camUpdate`). Amir is dus even groot in beeld als op een andere map, en elke x klopt bij iedereen. Vaste plekken mogen daarom
  gewoon getallen zijn (`MPC_TOREN_TON`, `starts`, `midden`, de fonteintjes in `dauw`); verander je de maat, reken ze dan opnieuw uit.
  700 is bewust: snelheden en de winkelkamers (`MPC_WINKEL_KAMER`) staan vast in px, dus alleen op de maat van een laptopvenster (702) zijn
  ze gelijk aan klein Kofara. Tot 27-12-2026 was het 900: toen liep iedereen 22% trager en was de winkel van Duka 7,6 Amir breed in plaats van 9,7.
- **Dieren** (`torenSpawn`): uit de grot links, het hol tussen toren en stad, en de kooien rechts, uit een knikkerzak. Een hol waar een
  speler binnen 1,6 Amir van staat doet niet mee (`vrij`). Een dier begint in het donker van het gat (`holTeken`; de gasten krijgen `hol`).
  De grot ligt achter de rand van de map: een vijand die daar begint moet eruit kunnen lopen. Een rand houdt daarom alleen tegen wie
  erheen loopt (`hardBlocked`, en sinds 28-12-2026 ook `scpBlocked`; daarvoor bleef de schorpioen in de rots elk beeld omdraaien).
- **Mensen** komen uit de deuren van klein Kofara en uit de open gaten van de toren (beneden en op de galerij). Een ruine heeft geen
  houten deur (`mpcDeurGat`).
- **In de buurt** (`nabij: 15` Amir, `mpcNabij`): alleen deuren en holen bij een levende speler. Zo hoeven 1 of 2 spelers niet de hele
  map af, en komt het bij een verspreid team van alle kanten.
- **Grenzen**: links houdt de rotswand (`huisMargeL: 6.7` Amir van de toren), rechts de kooien, zoals in klein Kofara. De rotslaag in
  de verte staat aan met `rotslaag`.
- **Lijsten**: eigen high scores (`HS_MAPS`), en Random map kiest hem pas met 3 of 4 spelers.

Testen: `node tools/kofara_maat_test.js` (tempo, winkel, tonplekken), `node tools/kofara_deuren_test.js --kaart toren`, `node tools/kofara_rand_test.js --kaart toren`, `node tools/schorpioen_grot_test.js` (de schorpioen uit de grot) en `node tools/mptest.js --kaart toren --vier --cb`.

## Ishmul, de voorstad (gebouwd, 19-11-2026)

`MP_ISHMUL_LEVEL`, `MPC_KAARTEN`, `mpcKaart`, `mpStarts`; in de lobby `MP_KAARTEN.coop` (id `ishmul`, "Ishmul, the outskirts")

De tweede map van Co-op Survival, uitgewerkt in een mockup met de opdrachtgever (eerst "The Flood Gate" genoemd). Van rechts
(de start, bij de rand) naar links:

- **Het plein** waar de stad begint: drie opstapjes van 28 naar 84 (`opstap: true`, zie "opstapjes" in `notities/stad.md`),
  de pleinvloer van Nyundo op de bovenste trede (`vloer: 'plein'` op het terras, en `grondSoort` plein), een pleinwand met
  bogen achteraan en een fontein. Een fontein op een terras wordt na de terrassen getekend (`waterFonteinTeken` met
  `opTerras`), anders viel de rand van het plein over zijn voet.
- **Het huis aan de rivier** met een galerij (401) en een deur boven. De galerij loopt een plank uit boven de rivier
  (`meer: [0.3, 0]`, samen 3,1 Amir in plaats van 2,8): staat de schildman voor je, dan rol je net langs hem en sta je
  achter hem nog op de galerij (de rol stopt op de rand, `ROL.rand`). Erop: de rand van de fontein (197), dan de luifel boven
  een raam aan de rechtermuur (de rechte springdoek met `kozijn`, `h: 350`, bovenkant 378), dan de galerij. De luifel hangt
  hoog genoeg dat je er vanaf de trap onderdoor loopt; eerst hing hij op 150 en dat zag er toevallig uit, en een luifel op
  hoofdhoogte haal je vanaf de straat niet (een sprong is zo'n 190).
- **De rivier** van 1280 breed met een brug op straathoogte: de enige weg naar de overkant.
- **De linkeroever**: twee huizen met een gedeelde galerij (401), een rieten kraam als opstap, en het hoge huis.
- **De savanne** tegen de rots (`grondSoort` savanne tot voorbij de rots, gras, een acacia en een struik). Boven de savanne
  houdt de stad in de verte op (`stad.achterTot`): links daarvan tekent `stadAchter` geen rijen huizen meer en vaagt het
  paleis weg, zodat je daar lucht ziet (hoe ver precies: zie hieronder).
- **De rotsreuzen** (`achterBeeld: {k: 'rotsreuzen', x}` in `stad`, `STAD_ACHTERBEELD`, `stadAchterBeeld`): in die lucht
  staan granieten rotskoepels in de verte (`design/stad/verte/rotsreuzen.png`, een Grok-plaat, magenta uitgeknipt). Eigen
  trage parallax (0.12), de horizon net boven de straat, een beetje nevel erover, rechts afgeknipt op de grens van de
  verste rij huizen en naar links herhaald. Hij doet niet mee met de witte tint (`tintNiet`). Met x schuif je de rotsen:
  -2050 zet de hoge rots tussen de acacia en het hoge huis als je bij de savanne staat.
  Elke rij huizen in de verte houdt op bij een vast huis van zichzelf (`stadAchterRanden`): dat huis schuift met zijn rij
  mee, dus er springt nooit een huis weg en er staat nooit een half huis. Eerder hield elke rij op bij de linkermuur van
  het huis aan de straat, en stond het huis in de verte dat die muur doorsneed er half en doorzichtig achter: een half
  spookhuis boven het dak (daarvoor sprong de rand bij elke muur een heel huis op, en nog eerder zag je op de brug lucht
  tussen de huizen). Welk huis het eerste is, rekent het spel een keer per level en schermmaat uit, met twee eisen:
  1. staat de eerste opening tussen de huizen aan de straat (de steeg rechts van het hoge huis) links op het scherm, dan
     begint de voorste rij daar al, zodat je rechts ervan nooit lucht tussen de huizen ziet. Verder naar rechts geldt het
     vanzelf, want het huis aan de straat schuift sneller dan de verte. Gerekend met zoom `STAD_RAND.zoom` (0,85), iets
     boven de meekijkende camera. Let op: de verte staat buiten `viewZoom`, de huizen aan de straat erin. Dit geldt alleen
     voor de voorste rij, die een steeg tot de grond vult; de rijen erachter houden op bij `achterTot`.
  2. bij de rots (`cliffs`) begint de verste rij (de daken) rechts van de middelste, zodat onder de daken altijd een huis
     staat en je de nevel daar niet als een plat blauw vak ziet. Daarvoor schuiven de daken naar rechts, niet de middelste
     rij naar links. De voorste rij is vrij: zijn muren lopen door tot de grond.
  Met de camera bij de savanne houdt de stad in de verte dus op als een trap van hele huizen, de voorste rij het verst
  (achter het hoge huis), en links daarvan staan de rotsreuzen in de lucht. Het paleis vaagt weg voor de rand van de
  verste rij, het achterbeeld houdt daar op (`grensRand`). Van 27-11 tot 07-12-2026 gold eis 1 voor elke rij en liep de
  middelste rij door tot de rots: toen stonden de huizen in de verte over de rotsreuzen heen.
  `tools/stadlucht.js` loopt de camera over de straat op vier schermen en meldt FOUT op elke plek waar tussen de huizen
  lucht te zien is (de rand van de voorste rij, `stadAchterRijen`) en waar een huis in de verte verspringt (`stadAchterRijen`).
- **De lucht** (`lucht: {wolken, vogels, gloed}` in `stad`, `STAD_LUCHT`, `stadLucht`, `luchtWolken`, `stadReigers`): wolken
  uit Grok in de stijl van de rotsen (`design/stad/verte/wolk_1..8.png`, gefacetteerd, middaglicht), witte reigers in een
  losse V in plaats van de gieren (met een dun grijs randje, zodat ze ook voor een wolk te zien zijn), en een warme gloed
  boven de horizon.

**De kleur**: Ishmul is van wit zand (`tint: 'wit'`, zie "de tint van een level" in `notities/stad.md`) en speelt altijd
overdag, met de blauwe lucht (`lagen: 'stad_dag'`, `versies: ['dag']` in `MPC_KAARTEN`: wit zand bij nacht werd grauw). De
opdrachtgever koos uit vijf beelden variant 3. **De luifel** naar de galerij van het huis aan de rivier is de strakke luifel
uit Stad 10, boven een raam aan de zijmuur (`h: 255, raam: true, maat: 0.45, ritme`): van de bovenste trede (het plein) erop,
en met een sprong naar links de galerij op. Eerst hing hij op 210 en was hij langer; dan leek het raam bijna op de grond te zitten.

Waar je begint: de host voor het huis aan de rivier, de gasten aan de overkant voor de twee huizen (`starts` in
`MPC_KAARTEN`). Het `start` van het level zelf blijft rechts op het plein: de rand (`rand: true`) rekent vanaf daar, en met
de start bij het huis lag de rechtergrens op -830 en het hele plein buiten de kaart. De treden zijn 80 breed: een vijand kijkt
zo'n 60 vooruit, en op een smallere trede zag hij al de straat eronder en bleef hij boven staan. Geen fakkels in de rots
(`rots: []`, die kwamen in de lucht uit), en op het huis met de kraam niet waar de kraam voor de muur staat.

Alles is te halen zonder speer (ook met de stokken), en er is geen balkon dat je niet haalt: de kruisboog komt hier uit de
deuren op de galerijen.

**De instellingen per map** (`MPC_KAARTEN`): het level, de deuren, de tonplekken, de starts per slot, het midden (voor de
revive-ton), het balkon voor de kruisboog, de fakkels per gevel en in de rots, en de kant van de dieren (`dierKant`) en van
de mensen (`mensKant`, met `mensKans`). De Dye Yard houdt precies wat hij had; `mpcKaart()` geeft de map die speelt (in de
episode altijd de Dye Yard-instellingen, die daar niet gebruikt worden). In Ishmul komen dieren alleen van links, en een
mens komt in 35% van de keren van rechts (het plein) in plaats van uit een deur.

**Random map** (`MP_KAARTEN.coop`, id `random`): de laatste keuze in de lijst, in Co-op Survival en in Survival (Co-op solo).
Bij Start loot `mpStart` een echte map uit de lijst (zonder `random` zelf) en zet die in de regels, zodat de gasten dezelfde
krijgen; elke Start loot opnieuw, een herstart met Shift+O speelt dezelfde map. `mpcKaart()` ziet dus nooit `random`.

**Testen:** `node tools/mptest.js --kaart ishmul --proef` loopt de hele proef op Ishmul. De controle op de fakkels verwachtte
8 bij nacht, maar sinds de fakkels in de rots zijn het er 10 (op main gaf hij al FOUT); nu telt elk aantal boven 0.

## De Water Court van Ishmul (gebouwd, 07-12-2026)

`WC`, `wcKaart`, `wcNu`, `wcOpen`, `wcDicht`, `wcHostStap`, `wcKlem`, `wcE`, `wcTeken`, `wcBanner`, `wcBordToon`; bericht `wcterug`

Op verzoek van de opdrachtgever: op Ishmul is de winkel geen kamer met een fade meer, maar de Water Court (de opbouw van Stad 18,
"the Shop Court") die rechts naast de straat opengaat. Hij zit altijd in `MP_ISHMUL_LEVEL` (gevels 3 tot 5, de geul met de stenen
brug, het aquaduct, de castellum, de ommuurde tuin, de poort dicht op 6940), maar achter de rand (grens 200, de camera kijkt er niet voorbij). Ishmul
zelf bleef zoals het was: gevels 0 tot 2 en hun indexen (deuren, fakkels, tonplekken) zijn dezelfde, alleen eindigt het plein nu op
140 in plaats van 600, met daarachter de opstapjes van de Water Court.

- **Open** (`mpcWinkelIn` op Ishmul): `wcOpen` zet `rechtsWall` op `WC.rechts` (6960) en `randZicht` op 780. De camera blijft die van Ishmul, en Ishmul heeft `camKlem` (op verzoek, 07-12-2026, net als Stad 18): Amir staat in de outskirts, op het plein en op het hof even hoog in beeld, met overal evenveel lucht. Zonder `camKlem` stond hij op het plein en het hof (h 84 en 140) hoger in beeld dan in de outskirts (h 0), omdat de camera pas boven `klimLift` meeklimt. Geen
  fade: wie leeft blijft staan, wie dood was staat op op de brug (`WC.brug`, met een fade). De voorwaarden zijn die van de winkel
  (`naarWinkel`, de baaskist eerst leeg met "Empty the veteran's chest first").
- **Dood in de Water Court** (`mpcWinkelOpStap`, sinds 26-12-2026): wie doodgaat terwijl de winkel open is, staat na `MPC_WINKEL_WEG.op`
  (4) s vanzelf op bij de brug (`WC.brug`), gratis en met 1 leven, ook als het hele team ligt. Er komt daar geen revive-ton. Het hart en
  de veren in zijn tas blijven zitten. Op The Raid is het in het dorp, op de andere maps in de winkel. Dood gaan kan daar door de wacht op
  de galerij boven Duka: wie hem wekt krijgt een klap van 1 leven (`wachtBetrap`), dus met 1 leven of minder val je.
- **Het bord** (`#wcbord`, `wcBordToon` uit `pvpStap`): "The water court is open", "You must go" en een pijl naar rechts, zolang je
  er nog niet bent; na de Ready "Everyone is ready", "Head back to Ishmul" en een pijl naar links, zolang je nog niet terug bent.
- **De grens**: de stadswacht (`WACHT`, rol `wc` in `stadswachten`) op `WC.dorpX` (270), op de looplijn zoals Amir en de vijanden.
  Tot 07-12-2026 stond daar een dorpeling in `smaragd`. Ben je voorbij `WC.grens` (340), dan houdt
  `wcKlem` je daar tot de fase `terug` is (in een huis gelden de muren van het huis).
  Wie de Water Court in loopt (de welkom) ziet de wacht zich naar hem omdraaien (`wachtDoe('wc', 'rechts')`); is iedereen Ready
  (`wcterug`, bij de host en de gasten), dan draait hij terug naar de straat en doet hij de speerslag (`wachtDoe('wc', 'slag')`,
  zie "de stadswacht" in `notities/stad.md`).
- **Ready**: E bij de stadswacht (`wcE`, hij antwoordt met zijn stem): de eerste vraagt "Are you ready for the next round? (E)", een tweede binnen 3 s is Ready
  (`mpcKlaarDruk`), en Ready is E weer Not ready. Zijn wolkje (`wcTeken`, `wachtWolkTeken`) zegt daarna hoeveel er Ready zijn of dat iedereen klaar is.
  Zijn stem (`sounds/stadswacht/`, `wachtGeluid`): de groet in het Bambara bij de eerste E (`groet` of `groet_ochtend`, bij Clear night
  `groet_avond`), `welkom` als je de Water Court binnenkomt, `nietklaar` bij Ready als het team nog niet klaar is, `watching` als
  iedereen klaar is of je alleen speelt.
- **De poortwacht**: een tweede stadswacht (rol `poort`) op `WC.poortX` (6740), voor de dichte stadspoort aan het eind. E
  (`wachtPoortE`): hij praat, zegt `spionnen`, `watching` of de groet (knikkerzak), en zijn wolkje zegt "At this moment you can't
  go further into Ishmul" (`wachtPoortTeken`).
  Ready kan alleen bij de guard (op verzoek, 07-12-2026): het winkelscherm heeft hier geen Ready-knop en R doet niets
  (`mpcKlaarDruk(vanGuard)`, zonder `true` een hint naar de guard). Zolang je in de Water Court bent en nog niet Ready, staat dat
  in wit op het bord (`hint`, met een pijl naar hem als je meer dan twee Amir voorbij hem staat; niet bij hem, daar zegt hij het
  zelf, en niet met het winkelscherm open). De deur in de winkel is in de Water Court een gewone deur naar buiten (geen `klaar`).
- **Terug**: is iedereen Ready, dan zet de host de fase op `terug` (`wcterug`), zonder aftellen. Staan alle spelers op de straat
  van Ishmul (`wcInIshmul`: links van `WC.terugX`, 140, niet in een huis), dan `winkelUit`: `wcDicht` zet de rand terug en de host
  begint de pauze (`mpcVolgendeRonde`).
  De grens om te lopen staat dan meteen weer op 200 (de Water Court zit op slot), maar de camera niet: `wcDicht` zet
  `randZicht` op wat er op dat moment voorbij de grens in beeld is, en `wcRandStap` laat dat zacht naar nul zakken (`WC.zak`,
  1,5 per seconde). Tot 07-12-2026 sprong de camera daar in een beeld zo'n 660 px naar links, want wie op 140 staat, staat vlak
  voor de rand.
- **Duka en Kivuli**: de winkelkamer heeft hier de deur van gevel 5 (`binnen[0].gevel`), dezelfde kamer als altijd. Kivuli's klok
  loopt vanaf de eerste speler in de winkelkamer (`wcHostStap`, `kivpraat`), niet pas bij het praten; in versie 2 stapt hij dan
  ook meteen binnen (`kivin`), anders kon hij vertrekken zonder ooit binnen te zijn geweest en kwam Duka nooit terug. Kivuli loopt
  bij iedereen door, ook bij wie buiten staat (`kivStap` in `winkelGeheimStap`), zodat zijn klok voor iedereen gelijk loopt. Komt Duka niet terug, dan
  blijft de Water Court open (geen `winkelUit`) en blijft de toonbank dicht.
- **De versie** (overdag, avond, diepe nacht of Clear night): de Water Court ligt onder dezelfde lucht, dus bij de winkel wisselt er niets; om de 3 rondes
  wisselt het aan het begin van een ronde, zoals zonder winkel.
- **De kamer boven** (op verzoek, 07-12-2026): de twee deuren aan de galerij (gevel 4 en de verdieping boven Duka, gevel 5) gaan
  naar een kamer, zoals in Stad 18. In Stad 18 lag die op de plek van de achterkamer, hier op `WC.boven` (-25000 tot -26600),
  met een eigen houten vloer. `mptest.js --wc` kijkt na dat E bij elke deur daarheen gaat.
- **Meer ruimte en de kelder** (op verzoek, 14-12-2026): alles van de Water Court vanaf de stenen brug (x 975 en verder) schoof
  400 naar rechts (eerst 600, op verzoek dezelfde dag wat krapper: de geul nu 1976 tot 2504, gevel 4 op 3520, Duka op 2900, de
  castellum op 4830, de poort op 5850, `WC.poortX` 5650, `WC.rechts` 5870, `ARN_COOP.wcPoort` 5850 en `terug` 5300; het kind, de lopers en de dadelverkoper mee; sinds de tuin, zie hieronder, staan de poort en de wacht 1400 verder). De kraam kwam
  dichter bij het losse huis (1420), de dorpelinge op 1580. In het nieuwe stuk tussen het losse huis en de brug staat rechts
  tegen gevel 3 een aanbouw met de kelder van voren (`lv.kelderVoor`, `KVOOR`, zie `notities/kelder-voor.md`). De kelder is
  dicht, behalve met het teken (en voor de designer); erachter ligt sinds 1-1-2027 de waterkelder (`WKEL`, `WC.kelder` is zijn midden), met een deur naar de winkel van Duka (voor de toonbank). Stad 18 (`STAD_18`) heeft de oude maten nog.
- **De ommuurde tuin** (op verzoek, 19-12-2026, uit de proef Stad 22, zie "Stad 22: de ommuurde tuin" in `notities/stad.md`): tussen
  de castellum en de stadspoort de tuin in twee platen (`wh_tuin_diepte` en `wh_tuin`). De poort ging eerst 1400 verder
  (19-12-2026) en op verzoek (20-12-2026) weer 310 terug, zodat het stuk achterste muur tussen de castellum en de voorste
  tuinmuur half zo lang werd: `pleinpoorten` 6940, `WC.rechts` 6960, de terrassen en de grondsoort tot 8400, `ARN_COOP.wcPoort`
  6940 en `terug` 6390, de pot voor de oude poort weg, het gebied van de dadelverkoper tot 6490. De tuin heeft geen vaste plek
  meer: met `tegenPoort: 6940` sluit de achterste muur aan op de linkertoren van de poort, en met `totX: 4830` loopt hij links
  door tot achter de castellum (zie TEGENPOORT in `notities/stad.md`). De poort zelf is de diepe poort (`diep: true`, `POORT_DIEP`, ook in `notities/stad.md`). De poortwacht (`WC.poortX` 6740) staat niet zoals in
  Stad 22 naast de tuin maar 200 voor de poort, zoals altijd op Ishmul: anders takelt het hek voor de arena op buiten beeld.
  `mptest.js --arena` kijkt de terugkeer na tegen `ARN_COOP.terug` (eerst vast 4700).
- Niet meegenomen uit Stad 18: de lopers en de dadelverkoper.
- **De muziek** (`WC_MUZ`, `wcMuz`, `wcMuzStap`, `wcMuzBinnen`; op verzoek, 07-12-2026): wie de Water Court in loopt (voorbij de
  guard, `WC.dorpX`) hoort Ishmul Water Court (`music/watercourt.mp3`), wie terug is op de straat van Ishmul (`wcInIshmul`) weer de
  gewone muziek; per speler, in een huis blijft het zoals het was. Het nummer heeft 0,85 s stilte en een aanzwellen tot de eerste
  klap (2,552 s) en eindigt na 27,813 s met een slotklap en uitsterven: bij binnenkomst speelt het vanaf 0,85 s, daarna alleen de lus
  van tien maten (95 bpm, 25,261 s). Het loopt via de AudioContext (een `<audio loop>` geeft een gaatje en kent geen lusstart): de
  lus is een eigen buffer met 25 ms overvloei in het staartje (`wcMuzLusBouw`), naar de echte speakers (`acEcht`) met de schuifjes
  Volume en Music. De gewone muziek loopt stil door (`muzDoelVol`) en komt bij het naar buiten gaan in 1,8 s terug; Kivuli's muziek
  laat ook deze zakken. Sandbox: Muziek, **Water Court**; een level kan het vragen met `muziek: 'watercourt'`.
- **Het volk** (op verzoek, 07-12-2026): elke dorpeling hooguit een keer. Op het hof lopen de dorpeling met de zak en de
  waterdraagster van The Raid (`stadLopers` zoals in Stad 18: hij voorbij de brug uit en in gevel 4 en 5, zij voor de brug
  uit en in gevel 3, haar pad rechts van de guard), het kind met de vlinder, en de dadelverkoper (`dadelVerkoper: {x, gebied}`,
  `jasVredeStap` in `mpcHostStap`: een vermomde Jasusi met `vrede` die over het hof wandelt, zonder `mpSoort`, dus hij telt
  niet mee voor het eind van een ronde; de gasten krijgen hem met de stand). Van het stilstaande volk blijft alleen de
  dorpelinge (1580, achter de kraam op 1420; op 1280 achter de kraam op 1100 viel ze weg), op ware grootte (`s: 1` op een figuur, in plaats van
  `STAD_VOLK.maat`). Volk op een terras wordt nu na de terrassen getekend (`volkTeken(.., hoog)`), anders viel de pleinvloer
  over hun voeten. De diepte (ze staan tegen de muurvoet) blijft voorlopig zoals hij is; de opdrachtgever komt erop terug.

**Testen:** `node tools/mptest.js --wc --spelers 2` (met `--shots map`: het bord, de hint, de guard, en de rand van Ishmul dicht; met
`--kivv 2` Kivuli in die versie; ook de muziek). In een venster: `node tools/wcmuz_test.js` (de sandboxknop, de naad, de grens).

### Wat dicht is staat stil (gebouwd, 2-1-2027)

Tom hoorde in Kofara het kind uit The Dye Yard giechelen terwijl de hof dicht was. Sindsdien geldt voor alles achter de dichte grens, in Kofara, The
Broken Tower, Ishmul, The Caravan, The Arena en The Heist: geen geluid, geen stappen en geen tekenwerk.

- **Een grens voor alles:** `dichtGrens()` is de wereld-x van de dichte grens (`cliffAt().wall`), of `null` als de hof open is of het level geen hof heeft.
- **Geluid:** `dichtStil(x)`. Voorbij de grens zwijgt alles meteen, ook als de hof net dichtgaat en nog half in beeld is: de lach van het kind, de
  speerslag van de wachten, de rivier en de fontein van The Water Court.
- **Stappen:** `dichtRust(x)`. Het kind, de dorpeling met de zak, de waterdraagster, de wachten, het stadsvolk, de dadelverkoper en het water staan stil,
  en de host stuurt er ook geen berichten over. Ze blijven bewaard en gaan verder waar ze waren. Bij de drie lopers telt de linkerkant van hun pad.
- **Tekenen:** `zichtR()` is de rechterrand voor "is dit in beeld". Die lag altijd een heel scherm te ver (`W / viewZoom() + W`); met een dichte grens ligt
  hij `DICHT.rand` (1) Amir erachter, want de camera komt er niet voorbij (`randCam`). Het beeld op straat is op de pixel gelijk. Tekent je nieuwe ding in de
  stad, gebruik dan `zichtR()`.
- **Bijna open** (fase `naarWinkel`, 3 s): de figuren lopen alvast, zonder geluid, en `hofKlaarStap` (`HKL`) laat de browser de plaatjes van de eerste drie
  schermen van de hof een voor een uitpakken. Het bakken van de grote platen gebeurt al een keer in de rust voor een ronde (fase `wacht`), een plaat per beurt.
- **The Raid** heeft geen dichte hof: het dorp is daar speelgebied. Het kind bestaat er alleen tijdens de markt.

Gemeten zonder videokaart: in Ishmul tekent hij met de hof dicht 290 tot 348 plaatjes per beeld in plaats van 351 tot 405. In Kofara scheelt het tekenen
bijna niets, daar sloeg `vhTeken` de hof al over. De eerste beelden na het opengaan duren ongeveer even lang als eerst. Test: `node tools/dichte_hof_test.js [--kaart dye|ishmul]`.

## De arena van Ishmul (gebouwd, 13-12-2026)

`ARN_COOP`, `arnCoopRegel`, `arnCoopKomt`, `arnGa`, `arnBinnen`, `arnKlaarDruk`, `arnHostStap`, `arnRonde`, `arnPlan`, `arnSpawnPoort`,
`arnChaserSpawn`, `arnWin`, `arnUit`, `arnTerug`, `arnPoortE`, `arnOntvang`; berichten `arnGa`, `arnKlaar`, `arnK`, `arnR`, `arnW`, `arnUit`

Op verzoek (overdracht `claude/arena_coop_overdracht.md` in het project): in Co-op Survival en Survival (Co-op solo) op Ishmul
roept af en toe de arena van Stad 19 (zie `notities/arenameester.md` en ARN).

- **Een strook, geen levelwissel.** Staat de arena aan in de regels, dan krijgt de kopie van `MP_ISHMUL_LEVEL` in `mpCoopStart` een
  `arenaPlaat: {x: ARN_COOP.x, strook: true}` (-40000: ver van de straat, de winkel en de kamers boven), `arenaMeester` en de
  pleinvloer. Zo blijft alles van het potje staan (goud, spullen, de ronde). Alles van de arena geldt alleen binnen `ARN_COOP.zone`
  van het midden (`arnStrookIn`, `arnAan` kijkt naar `world`): de klem, de camera, het publiek, de arenameester. Daar is
  `endWall` -Infinity (de zijpoorten zijn de muren), `arnVijandKlem` houdt elke vijand (ook een groep fosfor) tussen de
  zijpoorten en de revive-ton staat er ook tussen. De looprand draagt alleen de chaser (`arnVloerDun` in `vloerBij` met
  `vloerDun`, zoals de platen van The Raid). `mpCoopLaad` laadt de hyena, de drie slangen en de chaser, ook als ze in de lobby
  uit staan. Zonder de arena in de regels krijgt het level niets en laadt er niets extra.
- **Wanneer** (`arnCoopKomt`, de host, bij elk gewoon bezoek aan de Water Court): `arenaRitme` keer terug naar Ishmul, dan een keer de
  arena; met `arenaEerst` begint het met de arena. Het bezoek na de arena telt niet. De host stuurt het mee in `winkel` (`ar`), en
  `wcOpen` zet `wc.arena`.
- **In de Water Court**: het bord (`wcBordToon`, `k = 'arena'`) zegt "The arena is calling" met "Ready? Talk to the guard at the arena gate"
  en een pijl naar rechts, tot je bij die wacht staat. De guard aan de straatkant zegt dat de arena roept en neemt geen Ready aan; zijn
  praatteken (`PRAAT`) staat dan niet boven hem. Ready zeg je bij de poortwacht (rol `poort`, `arnPoortE` vanuit `wachtPoortE`), net als bij
  `wcE`: E vraagt het, E nog eens is Ready, Ready is E weer Not ready; zijn wolk (`arnPoortTekst`) telt wie Ready is.
- **Naar binnen** (`arnGa`, bij de host vanuit `mpcWinkelKlaar`, bij een gast op `arnGa`): `mpcWinkelUit(true)` (Kivuli weg, het rek
  vol, maar de Water Court blijft tot de wissel open en er komt geen pauze), dan een `stadTrapFade` met `vries`: eerst
  `ARN_COOP.vries` s stilstaan terwijl het hek van de stadspoort aan het eind (`ARN_COOP.wcPoort`, `hekOpen`) traag optakelt, dan de
  fade. Bij de wissel (`F.na`, `arnBinnen`) gaat de Water Court dicht en komt het team naast elkaar de rechter zijpoort uit; het hek
  kruipt achter hen dicht (`arnBinnenT` in `arnLift`). De host speelt de fase `arena`.
- **Ready bij Mfalme Mchanga**, in zijn keuzemenu (`amJa`, zie `notities/arenameester.md`, "Het gesprek"; `arnKlaarDruk`, `arnKlaar` naar de host, `arnK` naar iedereen): pas als iedereen Ready is begint ronde 1.
- **De rondes** (`arnHostStap`, `arnRondeZend`, `arnPlan`): 1) drie hyena's; 2) drie slangen uit de knikkerzak (`arnSlangKnikker`,
  zandslang, zwart, knock en een groep fosfor, elk twee keer, over het hele potje), een groep fosfor telt als een; 3) een slang en
  twee hyena's (welke poort de slang krijgt is geschud), en als de drie poorten leeg zijn springen er een voor een drie chasers van
  de looprand (`arnChaserSpawn`: ze vervagen uit het publiek terwijl ze al hurken, en springen naar de dichtstbijzijnde levende
  speler toe met `banGjStart`). Op is een ronde als alles uit het plan er is en niets ervan meer leeft (`A.lijst`, `mpcLeeft`);
  dan krijgt iedereen `MPC.rondeGoud` en gaat `arnW` rond. Na `ARN_COOP.pauze` s de volgende ronde (`arnR`); na de derde na
  `ARN_COOP.uitNa` s `arnUit`, met wat de host voor de winkel besliste (Kivuli, het geheim).
- **Terug** (`arnUit`, `arnTerug`): fade naar de Water Court voor de arenapoort (`ARN_COOP.terug`), wie neer lag staat op, en
  `mpcWinkelIn` opent de Water Court met de winkel van Duka (zonder arena). Daarna gaat het zoals altijd: Ready bij de guard,
  terug naar Ishmul, de pauze.
- **Neer en revive** zoals altijd in Co-op; iedereen neer is game over. De arenaronden tellen niet als ronde van Ishmul (de HUD blijft
  op de ronde van Ishmul staan).
- **De lobby**: het blok Arena (`MP_BLOKKEN`, alleen bij Ishmul en Random): `arena` (vinkje, standaard aan), `arenaEerst` (standaard uit)
  en `arenaRitme` (1 tot 4 keer Ishmul per arena, standaard 2), en `arenaLagen` (twee lagen, standaard uit).
- Zonder het vinkje Two levels zitten er geen richels in de strook en is de looprand voor de spelers niet te halen; met het vinkje wel (zie
  "Twee lagen" hieronder).

Niet gedaan: een gast die midden in de arena ververst (MP_TERUG) komt terug op zijn startplek in Ishmul, niet in de arena.

**Het beeld zakt tot de onderrand (`arenaPlaat.laag`, `arnZak`, 22-12-2026).** De grondtegel is 0,18 schermhoogte hoog, dus
uitgezoomd kwam hij niet tot de onderkant van het scherm en bleef daar een kale bruine rand over. In Stad 19 en Co-op zakt de camera nu
precies zoveel (0,18 x schermhoogte x (1 - zoom)), ook als de zoom in een gevecht wisselt. Niet met aanraakknoppen, en niet in de
tutorial en Test 112: die hebben het veld niet.

**Twee lagen: omhoog via de richels, omlaag via de bres (`ARN_BRES`, gebouwd 22-12-2026).** Een arenavariant met de arenavloer en de
looprand erboven, geen lift. Je loopt een rondje: rechts via de drie richels omhoog, over de looprand naar links, door de bres omlaag.

- **Aan** met `arenaPlaat.tweeLaags: { bres: 1 | 2 | 'zak', puin: true | false }` (`arnTweeLaags`); zonder dat veld is de looprand heel. In
  de lobby van Co-op het vinkje **Two levels: ledges up, breach down** in het blok Arena (`arenaLagen`, standaard uit): `mpCoopStart` zet
  dan `tweeLaags` (zak, met puin) en kopieert de richels van Stad 19 naar de strook. In Stad 19 kies je met de knoppen linksboven
  **Breach** (off, 1, 2, bag) en **Rubble** (`bresKnop`, `arnBresKnopZet`); de richels staan daar altijd.
- **Welke bres**: `arnBresNu` (0 geen). De knikkerzak (`arnBresTrek`, elke bres twee keer) trekt in Stad 19 bij elke start van het level
  (`arnBresKies`), in Co-op een keer per bezoek aan de arena: de host trekt (`arnBresCoop`, de zak zit in `pvp.coop`) en stuurt hem mee in
  `arnGa` (`bres`). Hij blijft dus alle drie de rondes liggen: wisselen terwijl je erbij staat zou je zien.
- **De vloer**: `arnPlats` geeft twee stukken met het gat ertussen (plaatpixels 1295-1530 en 1315-1502, 1,1 en 0,9 Amir). Rennend spring je
  er ruim overheen; lopend haal je bres 1 niet en bres 2 alleen vanaf de rand. In Co-op is er geen doorval: de bres is de weg terug.
- **Tekenen** (`arnBresTeken`, vanuit `arnTeken`): over de plaat `bresN.webp` (met puin) of `bresN_kaal.webp` (zonder). Op `achter4.webp`
  stonden twee mannen en een kind op die plek; het lapje `bres_volk.webp` (`tools/arena_bres_volk.py`) haalt ze weg, het publiek op de
  tribune blijft. Sinds 28-12-2026 ligt het lapje er altijd (ook zonder bres), want de mensen op de looprand zijn nu levend
  (`ARN_VOLK`, notities/arenameester.md); de lege arena slaat het over. De maten staan in `ARN_META` (`bressen`,
  `bresVolk`), overgenomen uit `arena.json`.
- **Het puin** is alleen decor. Los ligt het klaar (`bresN_puin.webp`, `puin` in `ARN_META`): kaal plus puin is de hele bres, voor de
  interactie die Tom later wil. Het spel laadt die laag nog niet.
- **Vijanden** (regel 7): wie beneden loopt merkt niets van de bres en neemt de richels niet. Voor de chaser op de looprand is het gat een
  ravijn: hij stopt aan zijn kant. Komt hij uit het publiek terwijl zijn doel op de looprand staat, dan rent hij daar op hem af; staat zijn
  doel beneden, dan springt hij er aan de voorkant af waar hij staat (`arnChaserAf`), nooit door de bres.
- **De art**: Grok-edits van een uitsnede van `achter4_leeg.webp` (x 1120-1710, y 380-1144), gebakken met `tools/arena_bres_bak.py`.

**Testen:** `node tools/bres_test.js` (Stad 19 met echte toetsen, elke stand van de knoppen; `--deel` voor een stuk) en
`node tools/mptest.js --arena --spelers 2 --cb`, met `--lagen` voor twee lagen (met `--shots map` schermafdrukken van het bord, de wacht, de poort, de
rondes, de sprong van de chasers en de terugkeer). `--cb` is het Chromebook-profiel: zonder liepen twee vensters op een machine
met 8 GB vast tijdens het laden (het venster van de host ging over de 3 GB).

## The Raid (gebouwd, 2-12-2026)

`MP_RAID_LEVEL`, `MPC_KAARTEN.raid`, `raidSpawnPlek`, `raidPoortRaak`, `raidPoortStap`, `raidPoortDoel`, `raidKeiRol`,
`raidTentOpen`, `raidKooiOpen`, `raidRonde`, `raidNetUit`; in de lobby `MP_KAARTEN.coop` (id `raid`, "The Raid on Ndarakwe"; het dorp heet Ndarakwe, zoals Ishmul de voorstad)

De derde map van Co-op Survival, op de savanne bij avond, met de opbouw van Test 105 (de bouwstukken staan in `RAID`, zie
`design/savanne/wal/README.md`, `spawnrots/README.md` en `tent/README.md`). Van rechts naar links: het bandietenkamp (twee
tenten, twee kooien met een hyena, het kistje), de vlakte waar het team begint (`starts` -2800,
-2950, -3100), de spawnrots met de kei voor de linkeropening, de dorpsmuur met de poort en de kar ervoor, het dorp met de
put en drie hutten, de tempel, en een huis aan het einde tegen de rotswand. Ook in Survival (Co-op solo) en in Random map.

Ingekort op verzoek (3-12-2026): rechts houdt het level op in de rechtertent (`rechtsWall: -650`); die tent is decor
(`spawn: false`, `schaal: 0.8`, en `kleur`: het blauwe doek iets groenblauwer, `raidKleur`), de slangenkooi en het gras
daarachter zijn weg. Links staat de rotswand nu tegen het laatste huis (`cliffs` -12150), zonder de dode boom en de struik.
Een slang komt dus alleen nog uit de rots.

**Waar de vijanden vandaan komen** (`MPC_KAARTEN.raid.spawn`, `raidSpawnPlek`, vanuit `mpcSpawn`; de deuren van Ishmul
zijn er niet, `deuren: []`). Een ronde is nog steeds de vaste pot uit `mpcRonde`; de plek zegt alleen waar iemand binnenkomt.

- **Mensen** uit de linkertent (de rechtertent is decor) (de flap slaat open, `raidTentOpen`, een overvloeier van `tent_dicht` naar
  `tent_open`, en valt na `RAID.tent.open` weer dicht), uit de rechteropening van de rots (op de grond) of boven uit de
  opening op het plateau (de soorten van `STAD_DEUR.bovenSoorten`, hooguit `MPC.boven` tegelijk boven). Een kruisboog kiest
  uit de knikkerzak zoals de rest, dus net zo goed beneden; op het plateau staan nooit meer dan `RAID.bovenMens` (2)
  vijanden die geen kruisboog zijn (`raidBovenMens`), een kruisboog mag er altijd bij.
- **Dieren** uit de rechteropening (een grot) of uit een kooi met dat dier (`open: 'mpc'` op de kooi, `raidKooiOpen`: het
  deurtje, het beest stapt eruit en bij de host maakt `dkLos` er een vijand van Co-op van, `raidKooiLos`; in Co-op geen
  freeze). Zolang het deurtje open is en het beest er nog uit stapt telt de kooi al als levende vijand (`mpcLevend`), anders was de
  ronde om voor hij buiten stond. Een vijand van Co-op (`mpSoort`) verdwijnt niet als hij ver van de host staat (slang, schorpioen,
  hyena), want een kooi of een gast kan ver weg zijn. Alleen beesten komen uit een kooi, nooit een mens (`DKOOI.beest`). Een lege kooi is aan het begin van de volgende ronde weer vol
  (`raidKooienVol`, `rvol`).
- **De kei** rolt in ronde 4 weg (`RAID.kei.ronde`, `raidKeiRol`: hij rolt opzij langs de rots, draait, komt omhoog uit de
  grond, het gerommel van de rotswand, en het gruis blijft liggen). Vanaf dan komen mensen en dieren ook uit de linkeropening,
  in de rug van wie bij de muur staat.
- Welke plek het wordt komt uit een knikkerzak (regel 16, `raidKnikker`): per keuze aan plekken twee knikkers per plek
  (een verrassing van de wereld), zonder terugleggen.

**De poort** (`RAID.poort`): zeven levens met een balk boven de boog (`raidPoortBalk`, in de stijl van `vijandHpBalk`). De plaat
volgt de levens (`raidPoortStand`): 7 heel, 6 en 5 `wal_schade1`, 4 en 3 `wal_schade2`, 2 en 1 `wal_schade3`, 0 `wal_kapot`.
Een mens (bandiet, schildman, zweepman, Reinier) buiten de muur kiest de poort als doel als er geen levende speler
buiten staat (`raidPoortDoel` in `mpcDoel`, het doel `'P'`: de AI denkt met de stand van de poort, `raidPoortStandIn`); staat
er wel iemand buiten, dan gaat hij op die af. Maar alleen als hij er kan komen (`raidKanBij`, de toets van `banZelfdeHoogte`
met `raidVloerBij` erbij): staat de speler buiten op een hoogte die hij niet haalt (het plateau van de spawnrots, een richel),
dan wacht hij `RAID.poort.onbereik` (2) s onder hem (`o.raidOnb`) en gaat dan naar de poort; komt de speler weer op zijn
niveau, dan gaat hij meteen weer op hem af. Zo is de rots geen plek waar je de ronde stillegt.
Ook achter de muur leg je de ronde niet stil (op verzoek, 05-12-2026): staat het hele team binnen, dan heeft elke soort een
taak bij de poort (`RAID_POORT_SOORTEN`). De kooiman sleept erheen (geen duel en geen zicht op weg naar de poort, en in The Raid
komt hij ook van ver op je af) en slaat erop in het ritme van de anderen (`RAID.poort.bijKooi`). De kruisboogbandiet schiet erop:
een bout van een schutter met de poort als doel die in het hout slaat kost een leven (`krbPijlUpdate`). Een hyena krabt eraan,
een leven per `RAID.poort.perHyena` keer het ritme (`bijHyena`). Een slang of schorpioen aarzelt `RAID.poort.glip` s en glipt
dan onder de planken door naar binnen (`raidGlipStap`, niet midden in een beet of uitval, `RAID_GLIP_RUST`); die doen de poort
en de deur van het huis niets (`RAID_POORT_GLIP`) en zoeken de spelers op. Is de poort kapot, dan gaan zij naar de gang
(het doel `'G'` in `raidPoortDoel`, de stand van de wal, zonder klap) en vandaar naar de spelers. Een schorpioen ver van de poort
schuift zijn patrouille mee naar de poort (`raidScorpLok`), want hij valt pas aan als hij iets ziet. Een klap van een dier of de kooiman in de update
telt niet via `hurtPlayer` (`mpcWissel.dier`), alleen in `raidPoortStap`. De chaser slaat niet op de poort: die klimt over de wal
naar je toe en springt binnen af (zie "de klimsprong" in `notities/bandiet.md`). Wie voor de poort staat slaat er een leven af,
per mens een keer per `RAID.poort.per` s (wie voor de poort staat: binnen `bij` Amir, de zweepman binnen `bijZweep`, want hij slaat van verder) en de poort hooguit een keer per `RAID.poort.rust` s (`raidPoortStap`, bij de host
in `mpcHostStap`): de slag van een bandiet raakt pas in het tekenblok tegen Amir, dus telt hier het staan voor de poort. Een
klap in de update (Reinier) gaat via `hurtPlayer` ook naar de poort. Kapot is kapot, de rest van het potje: het blok van de
wal wordt een zwevende laag boven de gang (`raidLeg`), achter de personages tekent `wal_gang.png` en ervoor de voorkant van
de wal (`raidVoorkant`), die met `wal_gang_venster.png` vervaagt als er iemand in de gang staat (een speler of een vijand).
De host stuurt een klap met `rpoort` en de stand ook in elke `cs` (`raidNetUit`: levens en de kei), zodat een gast die iets
miste bijkomt.

**Het huis van het dorpshoofd** (op verzoek, 3-12-2026; `RAID.stuk.huis`, `raidHuis`, `raidDoelStuk`, `raidDeurDoel`,
`raidPoortX`, `RAID.huis`, `C.huisOm`; de platen en hun maten in `design/savanne/hoofdhuis/README.md`). Het laatste stuk links,
achter de tempel, met de dubbele deur om de rechterhoek naar de tempel toe. Een RAID-stuk zoals de wal: het hele huis
(`hoofdhuis_heel.png`) tekent achter de personages, en de stand van de deur is een deurstuk (`deurstuk_<stand>.png`, als `poort`
in de lagen) dat er op (1280, 760) overheen valt; bij heel slaat het spel het deurstuk over. De botsing is een terras van de
graanschuur tot de deur, tot boven het dak (5,2 Amir): je komt er niet op en het houdt een vijand tegen, met de rechterrand op
de deur. Het doel `'P'` is nu het stuk waar ze op slaan (`raidDoelStuk`): de poort zolang hij staat, daarna de deur.
- **Wie op de deur slaat**: dezelfde mensen als bij de poort (`RAID_POORT_SOORTEN`), op de grond, als de deur dichter bij hem is
  dan elke levende speler (met `MPC.wissel` als marge, zodat hij niet heen en weer wisselt). Wie tussen hem en de deur staat
  vecht hij dus eerst, wie langs het team glipt gaat naar de deur. Staat er een speler binnen `RAID.huis.bij` (1 Amir) van
  hem, dan vecht hij met die speler: je verdedigt de deur door ervoor te gaan staan. De chaser springt liever naar wie hoog
  staat, net als bij de poort (`raidDeurDoel`).
- **Levens en standen**: twaalf levens (`RAID.huis.levens`, vijf meer dan de poort, `raidMax(q)`), verder die van de poort
  (`RAID.poort`: `rust`, `per`, `bij`), met de balk boven de boog en de schade in drie gelijke stukken over de vijf standen
  (`raidPoortStand`). `raidPoortRaak(zelf, q)` en `raidPoortZet(n, q)` werken met een
  stuk; zonder `q` de poort (zet) of het huidige doel (raak).
- **Verloren**: de deur op nul, dan zegt de banner "The chief's house has fallen!" en na `RAID.huis.val` (2,6 s) komt het
  eindscherm van Co-op met die kop in plaats van Game over (`C.huisOm` in `mpcDodenStap`, `e.huis` in `mpcEinde`). Een klap op
  de deur of de poort na `RAID.alarm` (10 s) zonder klap geeft het alarm "The chief's house is under attack!" of "The gate is
  under attack!", en de poort die valt zegt "Defend the chief's house".
- **De doelen midden bovenaan** (`RDOEL`, `rdoelStap`, `#mpdoelst`, op verzoek van de opdrachtgever in plaats van de
  kaartjes linksboven): de poort en het huis onder elkaar, met Round, Score en Gold eronder (`#pvphud.rdoel` schuift de score
  omlaag). Het doel van nu staat groot op een houten bord met een gouden medaillon (de stand uit `mpTkRaidPortret`), het andere
  klein op een leren strook eronder; zolang de poort staat is dat de poort, daarna het huis. Een vakje per leven (`raidMax`),
  groen, geel (onder `RDOEL.geel`) of rood (onder `RDOEL.rood`). Een klap: het vakje dat wegvalt flitst wit (`rdbFlits`) en het
  bord tikt (`rdbTik`); bij `RDOEL.laag` (3) levens of minder pulseert het medaillon rood (`rdbPuls`). Tot `RAID.aanval` (3 s)
  na de laatste klap (`q.raakT`, gezet in `raidPoortZet`, dus ook bij de gasten) hangt er rechts een rood vaantje UNDER ATTACK
  aan, en hakt een spion eraan een geel (SPY AT THE GATE of SPY AT THE DOOR) met zijn voortgang als gele streep onder de balk.
  Valt de poort, dan zakt zijn bord naar de kleine plek (`rdbValt`), grijs met een rood kruis en de stempel BROKEN (het huis
  FALLEN), en schuift het huis omhoog (`rdbStijgt`). De balk boven de poort in de wereld (`raidPoortBalk`) is er in Co-op niet
  meer; buiten Co-op (Test 105) wel, als hij geraakt is. Het hout en leer komen uit de winkelknop en het prijslabel
  (`design/winkel_ui/hout.png`, `leer.png`, `tools/raid_ui_knip.py`). Ook in Co-op solo.
- **Sync**: de host beslist; `rpoort` heeft `k: 'huis'` voor de deur, en `raidNetUit` stuurt in elke `cs` ook de levens
  van de deur (het derde getal).
- **Waar**: `x: -12900` in `MP_RAID_LEVEL` en Test 105, de rotswand achter het huis op -14200. Een wereld-x is een
  schermpixel en de platen schalen met het scherm, dus de ruimte tussen de tempel en de deur hangt af van de schermhoogte: 3,1
  Amir op 1080p, ruim 5 Amir op een laptop van 900 hoog, en zo'n 0,8 Amir op 1440p. Dichterbij en ze raken elkaar op een groot
  scherm. De hut die aan het einde stond (`hut_koepel_groot` op -11850) en in Test 105 de struik en dode boom erachter zijn
  eruit: het huis van het dorpshoofd is het huis aan het einde.
- **De camera**: op 1080p met de meekijkende camera (0,75 onderweg, 0,8 in een gevecht) staan de deur, de witte band en het
  dak in beeld; alleen de hoorns op de top en de graanschuur vallen eraf als je bij de deur staat. Dat leest goed: je ziet
  meteen welke deur het is. Geen eigen view voor The Raid.

**De versie**: overdag, avond, diepe nacht of Clear night (op verzoek, 08-12-2026), elk met een eigen uitzicht van de savanne
(`lagen: { dag: 'raid_dag', avond: 'avond', donker: 'raid_donker', maan: 'raid_maan' }`: de lagen van `MPC_VERSIE` zijn die van
de stad; zie "De versies van de map"). De fakkels zijn die van het level (`fakkelsLevel`): tegen de achtermuur naast de wal
en tegen de hutmuren, in elke versie. Op de wal zelf hing er een in de gang als de poort kapot is; die staat nu op de achtermuur.

**De winkel** is sinds 20-12-2026 de markt in het dorp: zie "De markt van The Raid" hieronder. Tot dan was het de
winkelkamer van Co-op, ver van de map, met een fade erheen (2-12-2026; een eigen ingang in het dorp was toen afgewezen).
De kamer zelf (`lv.binnen` uit `MP_COOP_LEVEL`, met de achterkamer van het geheim) is er nog: hij hoort nu bij de hut van Duka.

**Revive en tonnen:** `midden` -5000 (tussen de rots en de muur), tonplekken op de vlakte en in het dorp.

**Testen:** `node tools/mptest.js --proef --kaart raid` (de proef van Co-op; de versiecontrole laat op deze map fakkels bij
avond toe) en `node tools/raid_test.js [map]`: Co-op solo op The Raid, de poort in elke stand, de gang, de kei, een vijand uit
een tent, uit de rots (rechts, boven, links) en uit een kooi, en bandieten die op de poort slaan als Amir op de muur staat,
met schermafdrukken, en het huis van het dorpshoofd: de deur in elke stand, de deur als doel als de poort kapot is, de deur in
`cs`, Amir bij een bandiet aan de deur, en de deur die valt met het eindscherm. De proef van mptest breekt op The Raid ook de
poort en slaat twee keer op de deur, en kijkt of de gasten meegaan (ook terug naar heel via `cs`). Sandbox, onder Savannedorp:
**Gate hit**, **Gate broken**, **Gate whole**, **Gate open/close**, **Boulder roll** (nog een klik legt hem terug), **Tent flap**, **Chief house**,
**Door hit**, **Door broken** en **Door whole**.

**De uitleg en de top 3** (`RAIDKAART`, 03-12-2026): in de lobby een kaart met wat je moet doen en de top 3 per aantal
spelers, in het spel de regel "Defend the chief's house" en de kaart voor wie hem niet zag, en op het eindscherm de top 3. Zie
"The Raid" in `notities/highscores.md`.

**Later** (niet gebouwd, op verzoek): de bouwer en zijn tenten, de chaser die de muur op springt, de slang uit een kruik.

## De Co-op episode (gebouwd, 18-11-2026)

`COOPEP_1`, `COOPEP_2`, `COOPEP_3`, `COOPEP_LEVELS`, `MPC_EP`, `MPC_EP_SOORT`, `mpEpNieuw`, `mpEpHostStap`, `mpEpAllenBijEind`,
`mpEpLevelKlaar`, `mpEpVolgende`, `mpEpBijFakkels`, `mpEpReviveX`, `mpEpNaast`, `mpEpEindToon`, `mpcEpSpawnGasten`

De derde modus in de lobby, **Co-op Episode** (`modus: 'ep'`, voor twee of drie spelers). Drie savannelevels na elkaar, van
makkelijk naar moeilijk, op verzoek van de opdrachtgever ("alleen uit als je samen het eindpunt bereikt", "revive met een
tonnetje op verschillende plekken"). Bij Map kiest de host het level waar het team begint (`MP_KAARTEN.ep`, id '0' tot '2').

- **De levels.** Gewone leveldefinities met de standaard voor een nieuw level (`view`, `hpBalk`, `slangEenKlap`, `zicht`,
  `camera`, `rand`, `speerInHand`), in de reeks `COOPEP_LEVELS`, zodat `levelcheck.py` ze nakijkt. Zonder `sneak`: de
  sluipaanval is in Co-op uit (de regie bevriest het beeld). Zonder doornbossen: wie de stokken heeft kan die niet kappen.
  `mpCoopStart` zet er net als op de map van Survival `stof`, `rugMax: 1` en de reeks van het team in.
  1. **The Long Grass** (makkelijk, `vlakte`): zandslangen, een schorpioen, twee hyena's, drie bandieten, twee keien.
  2. **Broken Ground** (middel, `hoogland`): een terras met een kruisboogschutter erop, twee ravijnen (220 en 240) om over te
     springen, twee makkelijke schildbandieten, bandieten met een dolk.
  3. **The Last Ridge** (moeilijk, `schemer`): een kruisboog op een terras, knock en zwart, een normale schildbandiet,
     fosfor, drie hyena's, de standaard-kooiman (zijn kooi breekt, sinds 20-12-2026) en een dolkwerper, twee ravijnen en
     aan het eind een elite-garde met vijf levens.
- **Alles van Co-op Survival werkt hier:** de host denkt voor de vijanden, `mpcUpdate`, de revive-ton en het symbool, de
  camera van een dode, de lijken. Geen rondes, geen winkel en geen goud (`mpcKill` geeft in de episode geen goud, de HUD
  zegt "Level 1 of 3   Score").
- **De spawns komen ook bij een gast.** De spawns van een level kijken alleen naar `world` (de lus in `updateSnakes`). Bij
  de host draait `mpcEpSpawnGasten` daarom per levende gast `updateSnakes` nog een keer met de stand van die gast
  (`mpcWisselIn`), dt 0 en een lege slangenlijst; wat dan komt, komt bij hem. `mpEpTag` geeft elke vijand uit een spawn
  zijn `mpSoort`, zodat hij meetelt voor de punten.
- **Het eind.** Bij de fakkels speelt `winLevel` niet uit: daar zegt `mpEpBijFakkels` alleen "Wait at the torches for your
  teammate". De host kijkt elk beeld of iedereen leeft en binnen `MPC_EP.eind` van de fakkels staat (`mpEpAllenBijEind`,
  een gast uit zijn nieuwste stand). Dan "Level complete" (`epklaar`, iedereen `godMode`), en na `MPC_EP.na` seconden het
  volgende level (`epnaar` met het level, `mpCoopStart(i)`). Elk level begint iedereen weer met 3 levens.
- **De revive-ton** komt bij de levende die het dichtst bij het lijk staat, waar dat ook is (`mpEpReviveX`): op zijn
  hoogte, niet in een ravijn, niet op een andere ton, binnen het level; lukt dat niet op zijn hoogte (hij staat op een kei),
  dan op de grond. Wie opstaat, staat naast wie het symbool pakte, ook niet in een ravijn (`mpEpNaast`).
- **De score** is van het team en gaat mee naar het volgende level (`mpEpNieuw` met `door`). Game over: R (iedereen)
  speelt hetzelfde level opnieuw, met de score, kills en tijd van het begin van dat level (`s0`, `k0`, `t0`). Na het
  laatste level het eindscherm **Episode complete!** (`mpEpEindToon`, de beste score in `amir.coopEpBest`), en R begint
  weer bij level 1 met score 0.
- **Testen:** `node tools/mptest.js --ep` (met `--spelers 2` voor twee) loopt het na: een spawn bij een gast, de host
  alleen bij de fakkels, een revive midden in het level, door naar level 2 met de score, game over en R, en het slot.

## De tweede Co-op episode: The Smugglers' Cellar (gebouwd, 20-11-2026)

`COOPEP2_1` tot `COOPEP2_7`, `COOPEP2_LEVELS`, `MPC_EPS`, `mpEpLijst`, `mpEpReeks`, `mpEpKaartLevel`, `mpEpBestSleutel`

Op verzoek van de opdrachtgever: een nieuwe Co-op episode van zeven levels, van makkelijk naar heel moeilijk, met een
regie die laat zien waar de vijanden binnenkomen, de kelder uit Stad 14, en een team dat bij elkaar blijft. Zelf ontworpen
(regel 3). Geen bazen (regel 12), geen doornbossen en geen sneak (zoals de eerste episode).

- **Meer episodes in modus 'ep'** (de derde is The Clay City, zie hieronder)**.** De map in de lobby kiest episode en level: id '0' tot '2' is de eerste (The Long Grass),
  'b0' tot 'b6' de tweede, in groepen (`optgroup`) in de lijst. `mpEpLijst` geeft de levels van de episode uit
  `pvp.regels.kaart`, `mpEpKaartLevel` het startlevel; alle logica van de episode (banner, HUD, het slot, het eindscherm) leest
  via `mpEpLijst`. De beste score per episode (`amir.coopEpBest`, `amir.coopEp2Best`). De banner haalt het begin van de
  naam weg met `MPC_EP.naamKop` ("Co-op 2: " en "Ambush 5: ").
- **De levels** (een smokkelbende volgen van de karavaanroute, door de poort, de stad in, tot hun kelder):
  1. **The Caravan Trail** (makkelijk, `vlakte`): twee hinderlagen van twee shots, bandieten voor, een van achteren.
  2. **The Dry Gate** (makkelijk, `tafelbergen`): een poort met hek en rotswand die in de regie opengaat, een ravijn, twee
     bandieten die van boven invallen (`neer`) en een makkelijke schildbandiet.
  3. **The Outer Quarter** (middel, `stad_dag`): een deur gaat open, een kruisboog op de galerij (de camera kijkt omhoog), nog
     een deur.
  4. **Market at Dusk** (middel, `stad_avond`): bandieten van de daken, een deur achter het team, de galerij, en het level
     eindigt in de kelder tegen een hoge leemmuur.
  5. **The Gatehouse** (moeilijk, `schemer`): twee poorten met een hek, een kruisboog van achteren, en een elite-garde met
     vijf levens uit de tweede poort.
  6. **Lantern Street** (moeilijk, `stad_nacht`, fakkels): deuren beneden en op de galerij, de daken, een dolkwerper, een
     zweepman van achteren; vier shots in de tweede hinderlaag.
  7. **The Smugglers' Cellar** (heel moeilijk, `stad_nacht`, fakkels): drie hinderlagen; de laatste begint met het luik dat
     openvliegt (**From the cellar!**) en een elite, en dan naar beneden: het hele team bij de kelder.
- **De kelder in Co-op.** `kelderUit` speelt in de episode niet uit maar zegt "Wait at the cellar for your teammate"
  (`mpEpBijFakkels(true)`); de host kijkt met `mpEpBijEind`, dat in een level met `kelder` de plek van de E neemt in plaats
  van de fakkels.
- **Testen:** `node tools/mptest.js --hl` (met `--spelers 2` voor twee, `--shots map` voor plaatjes van de regie in level 7).
- **De winkel in de episode (gebouwd, 20-11-2026).** Gevraagd: "in het nieuwste Co-op level twee of drie shops in
  gebouwen, en goud te verdienen; alle items van Co-op Survival te koop". Episode b heeft `winkel: true` in `MPC_EPS`
  (`mpEpWinkel`); de eerste episode niet.
  - **Goud:** `mpcKill` geeft ook hier `MPC.killGoud` aan iedereen, en `mpEpLevelKlaar` per gehaald level
    `MPC_EP.levelGoud` (10, niet na het laatste). De HUD toont `Gold`.
  - **Drie winkels** in een huis, elk tussen twee hinderlagen (of ervoor), zodat de lijn de deur niet afsluit: Ambush 3
    (gevel 4), Ambush 4 (gevel 3) en Ambush 6 (gevel 4). Een gewone `binnen` met `winkel` en een houten plafond
    (`zwevers`), de strook van -20000 tot -22200, zoals de winkels in de stadslevels; een tip ervoor zegt het.
  - **Het winkelscherm** is dat van Survival (`mpcWinkelToon`, de hele `MPC_WINKEL`), zonder Ready (Close is genoeg) en
    zonder pauze (`winkelUIOpen`): de host denkt voor de vijanden, en zijn pauze zou ze ook stilzetten bij wie nog op
    straat vecht. `hinderKlem` geldt niet in een huis (de lijn trok je anders de winkel uit).
  - **Mee naar het volgende level** (`mpEpNieuw`, `mpEpNaStart`): ieder houdt zijn goud, `koop`, de kalebassen en het gif
    in zijn tas; een extra leven blijft (`pvp.levens`), een gekocht speerslot komt terug en is aan het begin van een level
    gevuld. Na game over de stand van het begin van dat level (`tas0`), na het slot niets.
  - **Kisten** (gevraagd: "een kistje, maar maar voor een van de spelers te openen, en die krijgt het goud"): een in
    Ambush 2 tot en met 6 (20 tot 30 goud, in 3, 4 en 6 op de galerij). De host beslist (`mpcKistE`, `mpcKistNeem`): de
    host zelf meteen, een gast vraagt het met `kistVraag`. Iedereen hoort met `kistOpen` wie het was; die krijgt al het
    goud (`mpcGoudErbij`, niet gedeeld), bij de rest gaat het deksel leeg open met "Your teammate opened the chest". Wie te
    laat was hoort `kistNee` ("Too late"). Drukken twee tegelijk, dan wint wie het eerst bij de host aankomt.
  - **Testen:** `node tools/mptest.js --winkel` (met `--spelers 2` voor twee). Daarin ook de kist: allebei tegelijk E, en de gast alleen.

## The Clay City samen (gebouwd, 26-12-2026)

`kleiCoopLevel`, `kleiZwaar`, `mpKleiToon`, `#mpkleizwaar`, `pvp.inst.zwaar`, `pvp.regels.zwaar`, `MPC_EPS.c`

Op verzoek van Tom: de campaign ook samen, zodat hij als designer met een tester mee kan spelen. De derde groep in de lijst Map
van Co-op Episode, id 'c0' tot 'c6'. Het is dezelfde reeks `c` als alleen (`notities/episodes.md`); de levels zijn niet veranderd.

- **De moeilijkheid** kiest de host in de lobby (`mpKleiToon`, alleen bij deze episode in beeld). Hij gaat als `zwaar` mee in de regels,
  dus iedereen (ook wie terugkomt met Rejoin) bouwt hetzelfde level. Alleen (`pvp.klei`) blijft het de keuze van het keuzescherm.
- **Geen sluipaanval met een teamgenoot** (`kleiCoopLevel` zet `sneak` uit): de regie zet het beeld stil, zoals bij de andere episodes.
  De wachten van level 5 staan nog wel met hun rug naar je toe. De tip erover (`sluip: true`) komt dan niet. In City Survival
  (Co-op solo) staat de episode ook in de lijst, met sluipaanval.
- **Beloningen**: de goudregels, de winkels (level 2, 4, 6 en 7, in 4 Kivuli) en de tas zijn die van The Smugglers' Cellar. Uitgespeeld logt elke
  speler `epAlles`, dus een tester krijgt zijn 5 Play Points, ook met de designer erbij; de designer verdient niets. In de log staat `zwaar`.
- **De drukte schaalt niet** met het aantal spelers, net als bij de andere episodes: samen is het makkelijker dan alleen. Kies dan Hunter XL.
- **Escape** gaat naar de lobby (niet naar de kaartjes: `pvp.klei` is dan uit). De beste score van het team staat in `amir.kleiBest`.
- **Testen:** `node tools/mptest.js --klei --spelers 2 --levels 3-3` (een of meer levels, `--rejoin` voor de gast die ververst, met `--zwaar easy`, `normal` of `hard`). Per level een run
  van een minuut; hooguit twee naast elkaar, anders is het geheugen vol.

## The Ember Road samen (gebouwd, 26-12-2026)

`coopZonderSluip`, `marktKlaar`, `marktHostKlaar`, `marktBanner`, `marktStap`, `marktKiv`, `marktSlangKeus`, `marktSlangen`, `pvp.slangen`, `vhNetMaat`

Op verzoek van Tom: de vierde groep in de lijst Map van Co-op Episode, id 'e0' tot 'e9'. Dezelfde reeks `e` als alleen (`notities/episodes.md`),
zonder moeilijkheid; de levels zijn niet veranderd. Wat samen anders is:

- **Geen sluipaanval** (`coopZonderSluip`, ook voor The Clay City), dus level 7 is een gevecht in een volle straat; de tip erover komt niet.
- **Naar het plein en verder.** De host stuurt `epnaar`, met `markt: 1` voor het marktplein na level `i`.
- **De poort is Ready** (`marktPoortE`, `marktKlaar`): E is Ready, nog een keer E weer niet. Het gebruikt `C.wkKlaar` en het bericht `wkklaar` van de
  winkel van Survival; `mpcWinkelKlaar` heeft een tak voor het plein. De host gaat door als iedereen klaar is (`marktHostKlaar`), zonder aftellen. De banner
  (`marktBanner`) en de kaartjes (`wkTeamToon`) zeggen wie er mist. Wie weggaat telt niet meer mee; wie terugkomt is nog niet Ready. Begin je na Ready
  nog aan het ritueel van Shani of aan Duka en Kovu, dan ben je vanzelf weer niet Ready (`marktStap`), anders brak het vertrek het af.
  Is er nog maar een speler over, dan vraagt de poort het zoals alleen.
- **Kivuli**: de host trekt zijn waar bij het laden (`mpEpKivStart`, `kivep`); elk scherm zet hem neer zodra het plein staat en het bericht er is
  (`marktKiv`). Wat iemand koopt is weg voor iedereen (`kivweg`), ook voor wie later terugkomt. Ook als Kivuli of Jeradi in de lobby voor Survival uit
  staat, is hij hier.
- **Jeradi** heeft zijn zakken slangen per speler, een van elk per bezoek (`MARKT.jer.waar`).
- **De plekken in de hof** gaan in Amir over de lijn (`vhNetMaat`, `vhNetStand`, `jerZend`): een Amir is op elk venster anders lang.
- **De slangen voor de Wards**: `marktSlangKeus` bij de host, met een plek per speler wiens Serpent Ward nog drinkt (van een gast via `tasHeb`, veld `sl`), om en
  om over de slangen van het level. De lijst gaat als `sl` mee in `epnaar`, `cnieuw` en `herin`, want iedereen bouwt hetzelfde level. Na game over dezelfde lijst.
- **Rejoin** (`herin`): ook `markt`, `sl`, wie Ready is (`kl`) en de voorraad van Shani (`sv`). De bewaarde stand heeft nu ook het derde itemvak en het
  tegengif van Shani. Op het plein kom je bij de ingang terug, niet naast een teamgenoot (die kan in een kamer staan).
- **Testen:** `node tools/mptest.js --gloed --spelers 2 --levels 3-3` (een level met zijn hinderlagen en het plein erna), `--deel markt` (kopen bij alle vier, de
  poort, game over, de slangen, een tas oprapen), `--rejoin` (op het plein en in het level). De gast speelt in een kleiner venster. Alles: `node tools/test.js gloed`.
  Zonder `--spelers 2` doet er een derde speler mee: dan kijkt de proef ook of de poort dicht blijft tot de laatste Ready is.

## The Back Streets samen (gebouwd, 26-12-2026)

`wijkAan`, `wijkSamen`, `wijkGast`, `wijkModus`, `wijkVanHost`, `wijkTruc`, `wijkTerugPaneel`, `mpSpeerVast`, `mpSpeerVastPas`, `pvp.regels.wijk`

Op verzoek van Tom: de vijfde groep in de lijst Map van Co-op Episode, id 'w0' tot 'w6'. Dezelfde reeks `w` als alleen
(`notities/achterbuurten.md`); de straten zijn niet veranderd. `pvp.wijk` staat alleen aan bij solo vanuit het menu; `wijkAan()` zegt of er een
straat gespeeld wordt, ook uit de lobby (en in City Survival, die dezelfde lijst toont). Wat samen anders is:

- **De modus** kiest de host in de lobby (`mpKleiToon`, `pvp.inst.wijk`) en gaat mee in `pvp.regels.wijk`. In het paneel kan hij hem wisselen
  (`wijkmodus`). `wijkModus()` leest samen de regels en solo het apparaat; de keuze van solo verandert er niet door.
- **Altijd de speer.** `mpSpeerVastPas` zet hem in de lobby zodra de host een straat kiest en geeft je eigen wapen terug bij iets anders. Alleen bij
  de wissel: twee vensters op een apparaat delen `localStorage`.
- **De panelen** komen bij iedereen. Alleen de host heeft knoppen; een gast ziet de modus, "Waiting for the host..." en Leave the game (`mpGastUit`, dus
  met Rejoin). `paused` blijft uit, anders staat de host stil. Escape van de host brengt iedereen naar de lobby.
- **Berichten**: `cnieuw` heeft `w: {heel, cp, m}` (opnieuw, het laatste stuk, de modus), `wijktruc` (het trucje), `wijkklaar` (de straat is uit).
- **Vallen** is pas als iedereen ligt (`ceind`); een revive telt niet als val. Het laatste stuk geldt voor het team zodra een levende speler
  erlangs is (`wijkStap`, bij de host). Ieder houdt zijn eigen goud en tas (`wijkS.tas`, op zijn eigen scherm).
- **Het trucje** rekent de host uit met wie de kill maakte (`wijkKill`: zijn hoogte, zijn twee op rij, zijn levens). Haalt een speler het, dan
  heeft het team het. `wijkZand`, `wijkOpen` en `wijkGif` gaan niet over de lijn (`mpcVeld`): alleen de host leest ze.
- **De beloning** (`wijkGehaald`) loopt bij iedereen een keer, op zijn eigen apparaat. Play Points gaan zoals altijd alleen naar een tester.
- **Het wapenrek** is in de straten van ieder zelf: `rek` kent maar een rek per level, en straat 8 heeft er twee.
- **Rejoin** (`herin`, veld `wijk`): het laatste stuk, waar deze poging begon (`van`, want daarmee bouwt `wijkZwaar` het level), hoe vaak gevallen, het
  trucje en het paneel dat er staat. Anders dan bij de andere episodes kan terugkomen ook na een val: je krijgt dan hetzelfde paneel. Of je het
  gratis flesje van Jeradi al had, staat in de bewaarde stand (`wg`).
- **Straat 7** (`DEAL`): de host rekent uit hoe ver je bent en stuurt `deal` met `f` (`vecht`, `ton`, `drank`, `kaart`, `markt`), elke 2 s opnieuw. De kaart komt bij ieder apart en het spel
  loopt door; je loopt pas voorbij `stop` als je hem wegklikte.
- **Na straat 8** gaat de knop van de host naar de lobby; daar staat Survival.
- **Testen:** `node tools/mptest.js --wijk --spelers 2 --levels 3-3 --zwaar easy` (een straat van begin tot eind), `--deel val` (vallen, verder, het trucje van
  de gast; met `--zwaar nightmare` van voren af aan), `--deel extra` (de karavaan, het rek, Jeradi en elk trucje door de gast), `--rejoin` (in de straat, na de val en
  aan het eind). Alles: `node tools/test.js wijk`.

## De hinderlaag en het leiband (gebouwd, 20-11-2026)

`MPC_HL`, `hinderlagen`, `hinderReset`, `hinderStart`, `hinderStap`, `hinderShot`, `hinderHostStap`, `hinderAllenBij`,
`hinderVechtKlaar`, `hinderKlem`, `hinderHint`, `hinderCamX`, `hinderCamY`, `hinderBalken`, `hinderVast`, `MPC_LEIBAND`,
`leibandKlem`

Gevraagd: "bij bereiken van een punt freezed het spel en gaat de camera naar een paar plekken waar mobs binnenkomen (een
deur, een poort, van boven, van achter), dan weten spelers: ok, dit is de fight", en "spelers kunnen maar max X van elkaar
zijn, of ze kunnen door die freeze niet verder tot de andere speler levend en bij is". Beide zijn gebouwd.

- **Het veld.** `hinderlagen: [{x, vecht, shots: [{x, h, t, poort, deur, kelder}]}]` in het level; een spawn met `hl` (de
  index van de hinderlaag) en `shot` (het shot) hoort erbij. `readLevel` neemt het over, `levelcheck.py` kijkt het na (regel
  `hinderlaag`: shots, volgorde, niet in een ravijn, voor het einde, de poort, gevel en kelder bestaan, en een spawn wijst naar
  een shot dat er is; een poort die alleen door een shot opengaat telt bij `poorten` als geopend).
- **De lijn.** Op `x` staat een onzichtbare muur (`hinderKlem`, na `aanvKlem` in de lus): niemand komt er voorbij tot de
  hinderlaag open is. Wie er alleen staat krijgt een hint: wachten op het team, of eerst de dode teamgenoot reviven.
- **Het begin.** De host (`hinderHostStap`, in `mpEpHostStap`) begint pas als iedereen leeft en binnen `MPC_HL.verzamel`
  (650) van de lijn staat (`hinderAllenBij`), en stuurt `hl`. Wie in een huis staat telt niet als bij de lijn, en zolang
  het team in de winkel is begint er niets: de winkelkamer ligt op -20000, ver links van elke lijn, en telde eerst als erbij. Bij iedereen dan de regie (`hinderStart`): zwarte balken
  (`#hlbalken`), Amir staat vast (`hinderVast` in `amirVast`) en niets raakt hem (in `hurtPlayer` en `godMode`).
- **De regie** (`hinderStap`, in `mpCoopStap`, op echte tijd): na `MPC_HL.aanloop` per shot `MPC_HL.shot` seconden. De
  camera glijdt naar het shot (`hinderCamX`, een tak voor die van een dode in de lus; zonder `x` kijkt hij naar de deur,
  poort of kelder van het shot) en kijkt mee omhoog naar een dak of een deur op een verdieping (`hinderCamY`, in
  `updateCamera`). De kop van het shot (`t`, "From the gate!") komt als banner. Op het shot (`hinderShot`) komen de spawns
  van dat shot los (`sp.hlVrij`), een poort gaat open (`poortOpen`, bij iedereen, zodat het hek ook bij de gast optakelt),
  het kelderluik vliegt open, en een deur gaat open via de spawn (`stadDeurUpdate` slaat de in-beeld-eis over). De
  spawns komen op hun eigen plek (niet net buiten beeld) en hoe ver het team ook staat (de spawnlus en `poortUpdate`). Het
  beeld staat niet helemaal stil: de wereld loopt door, zodat je ze ziet binnenkomen; alleen de spelers staan vast.
  Daarna terug naar Amir en **FIGHT!** (of de `vecht` van de hinderlaag).
- **Het gevecht.** De lijn blijft dicht tot alle spawns van de hinderlaag er zijn geweest en er geen levende vijand meer is
  binnen `MPC_HL.rond` van de lijn (`hinderVechtKlaar`), of na het vangnet (`MPC_HL.vangnet`, 150 s). Dan stuurt de host
  `hlvrij` en zegt het spel "The way is open".
- **De lijn schuift mee in het gevecht** (`hinderGrens`, 20-11-2026). Zodra het gevecht begint ligt de lijn niet meer op `x`
  maar `MPC_HL.ruimte` (700, was 450) voorbij de verste vijand van de hinderlaag (zijn spawn, de deur waar hij uitkomt, een shot).
  Aanleiding: in Ambush 2 stond de makkelijke schildbandiet op -7600, voorbij de lijn op -6300; hij kwam niet vanzelf en het
  team kon niet bij hem, dus de lijn bleef dicht tot het vangnet. `hinderKlem`, `hinderHint` en `hinderVechtKlaar` lezen allemaal
  `hinderGrens`.
- **De vijanden wachten in de regie** (`hinderHoud`, in `mpcUpdate`, alleen bij de host). Wie er al was voor de regie staat de
  hele regie stil; een nieuwe vijand beweegt `MPC_HL.toon` (1,2 s: de deur uit, de poort door, van het dak) of tot hij binnen
  `MPC_HL.afstand` (500) van een speler is, en wacht dan tot FIGHT!. Gevraagd: "je moet zien dat er iets aankomt, maar niet
  gefreezed zijn tot ze op je staan". Daarvoor liep elke vijand de hele regie door (ruim 7 s bij drie shots) en stond hij bij
  FIGHT! al op je.
- **Een deur niet naast de lijn.** In Ambush 3 (eerste), 4 (tweede) en 6 (allebei) lag de lijn 230 tot 330 px van de deur
  van het eerste shot; die lijnen liggen nu 300 verder terug (en de vijanden van "Behind you!" 100 tot 200 mee). Houd bij een
  nieuwe hinderlaag een deur, poort of dak minstens zo'n 500 px van de lijn.
- **Testen:** `node tools/mptest.js --hl` speelt nu elke hinderlaag van Ambush 2 tot en met 6 na: bij FIGHT! staat geen
  vijand binnen 200 px van een speler, en na 6 s staat elke vijand binnen bereik van de lijn. `HL_LV=3,6` beperkt tot die
  levels (`HL_LV=x` slaat ze over), `HL_DEUR=1` print waar de deuren echt staan.
- **De lijn houdt ook de vijanden tegen, en je ziet hem (22-11-2026).** Gevraagd: "met stun hit met stokken sloeg ik de
  ambush vijand buiten de onzichtbare barriere, die ik ook zichtbaar wil". `hinderKlem` klemde alleen de spelers; een terugslag
  (de stun-counter, de draaislag) sloeg een vijand voorbij de lijn, waar niemand meer bij kon, en dan bleef de lijn dicht tot het
  vangnet. Nu zet de host in het gevecht elke levende vijand die links van `hinderGrens` komt terug op de lijn (zijn spawns
  liggen er allemaal rechts van). En de lijn is te zien: dezelfde lichtzuil als het leiband, maar rood (`HINDER_ZUIL`,
  `hinderZuilX`, in `leibandTeken`), voor en tijdens het gevecht, niet in de regie, binnen of als je dood ligt.
- **Het leiband** (`leibandKlem`, alleen in de Co-op episodes; in Co-op Survival, ook Ishmul en Co-op solo, loop je vrij, op verzoek van de opdrachtgever): een levende speler komt niet verder dan `MPC_LEIBAND.max`
  (1600, eerder 1200 en 1000) van een levende teamgenoot; wie al verder weg was (na een revive of een val) mag alleen dichterbij. Niet in een
  huis, de winkel, de regie of het gevecht van een hinderlaag (`hinderVecht`). Een hint: "Stay close to your teammate".
- **Ruimer en zichtbaar (21-11-2026).** Gevraagd: "vergroot de range met 20%, en zorg dat er licht duidelijk is tot waar je
  mag gaan". `MPC_LEIBAND.max` is 1200 (was 1000). Op de grens staat een zuil van warm licht met een plas op de grond en
  opstijgende vonkjes (`leibandGrens`, `leibandTeken`), die opkomt vanaf `MPC_LEIBAND.zie` (900) van de grens en zacht ademt.
  De grens is de doorsnede van `x ± max` rond elke levende teamgenoot (zonder de speling van wie al verder weg was). Hij
  wordt getekend na de lichtlaag en het weer (`leibandNa`, `leibandNaTeken`, zoals `stadNachtNa`): daarvoor kleurde de
  nacht hem blauw en dun. Niet als je dood ligt, in een huis of de winkel, of in de regie.
- **Anders dan gevraagd:** het spel bevriest niet echt (een `dt = 0` zou de vijanden ook stilzetten, en `mpcVriesWacht`
  ontdooit een freeze die te lang duurt); de spelers staan vast en zijn onaantastbaar, de vijanden lopen binnen en wachten
  dan (zie hierboven).

## Bijgesteld na het spelen (21-11-2026)

- **Meer ruimte (22-11-2026).** Gevraagd: "de ruimte qua afstand van elkaar is nog te klein, of de ambush-ruimte". Drie
  dingen: het leiband staat uit in het gevecht van een hinderlaag (`hinderVecht`, in `leibandKlem` en `leibandGrens`): de lijn
  houdt het team daar al bij elkaar, en bij "Behind you!" wil je je juist opsplitsen. `MPC_LEIBAND.max` van 1200 naar 1600,
  ongeveer de wereldbreedte in beeld op een laptop (1280 / 0,75 is zo'n 1700): daarvoor liep je al tegen de zuil terwijl je
  teamgenoot nog midden in beeld stond. En `MPC_HL.ruimte` van 450 naar 700, zodat er voorbij de verste vijand plek is om te
  ontwijken. `tools/mptest.js --hl` test nu 1600 en dat het leiband in het gevecht uit staat; de revive-proef zet het team
  eerst buiten `MPC_HL.verzamel` neer (de regie begon soms al voor de gast dood was).

- **Wie dood ligt pakt niets op.** `eDruk` en `sgPak` doen niets zolang `dead`: geen speer, rek of kist terwijl je op de
  revive wacht. Daarvoor kon dat wel.
- **Beginnermodus** (`mpcBeginAmulet`, `pvp.inst.coop.beginner`, de rij `#mpbeginrij` onder Map in de lobby, voor Co-op
  Survival en de episodes, niet het Duel): iedereen begint met `koop.amulet` op 2, de Gris-gris op trap 2 (20%). In de
  episode gaat die mee met `koop`, dus ook naar het volgende level; trap 3 koop je in de winkel.
- **Ambush 6 en 7 een tikje makkelijker:** per hinderlaag een vijand eruit. Ambush 6: de dolkbandiet uit de deur van
  hinderlaag 1 en die van het dak in hinderlaag 2. Ambush 7: de dolkbandiet uit de deur (hinderlaag 1), die van het dak
  (hinderlaag 2) en die naast de elite bij het luik (hinderlaag 3).
- **De kruisboog op de galerij is ook met de stokken te halen.** Een kruisboogschutter op een galerij hoort bij een
  hinderlaag en moet dood voor de lijn opengaat, maar zonder speer kwam je er niet bij. Op verzoek van de opdrachtgever geen
  rietkraam (die zet je zo op de galerij), maar een **doekkraam in de steeg aan de verre kant** van het lagere huis van de
  galerij: de doek werpt je op het dak (2 hoog, 771), en van dat dak spring je op de galerij (401). De speerman kiest de worp
  van afstand, de stokkenman de omweg. Ambush 3: de doek van -4900 naar -4625 (dak van huis 5). Ambush 4: de rietkraam onder
  de galerij (-3750, daarmee sprong je er direct op) is een doek op -3425 (dak van huis 4). Ambush 6: de doek van -3650 naar
  -3325 (huis 3) en een nieuwe op -5730 (huis 6). Ambush 7: de doek onder de galerij van -3600 naar -3325, en nieuw op -2530
  (huis 2) en -4930 (huis 5 en 6, voor twee galerijen). Nagemeten in Chromium: straat, tafel, doek, dak, galerij.

## Co-op solo (gebouwd, 18-11-2026)

De derde keuze onder Single Player, Survival (`btnsbcoop`, City Survival): Co-op Survival, of de Co-op episode, voor een speler, zonder verbinding
(`MP_SOLO`, `mpSoloOpen`, `pvp.solo`). Geen eigen arena naast Co-op (regel 4): `mpSoloOpen` maakt het `pvp`-object zoals
`pvpVerbonden` dat voor een host doet, maar zonder peers en zonder `pvpNetStart`, en opent de gewone lobby. Alles daarna
is de code van Co-op zelf; elk bericht gaat naar niemand.

- **Wat vanzelf klopt met een speler:** ronde 1 wacht op geen gast (`pvpGasten()` is leeg), Ready in de winkel is alleen
  de jouwe (`mpcWinkelKlaar`), R op het eindscherm begint meteen opnieuw, en wie doodgaat is iedereen, dus game over zodra de val
  uitgespeeld is (`mpcDodenStap`, `mpcEindWacht`): geen revive-ton.
- **De lobby solo** (de klasse `solo` op `#mplobby`, `mpsolo` op `#start`): geen Duel, geen Ready, geen spelerslijst of ping,
  geen "Waiting for the other players" onder de broek, de titel `MP_SOLO.titel`, en Start kan altijd (behalve zonder
  vijanden). De broek en het wapen kies je zoals in Multiplayer.
- **Bewaard apart:** de instellingen gaan naar `amir.mpsolo` (`MP_SOLO.sleutel`), niet naar die van de host (`amir.mp`).
- **Terug:** Escape geeft het pauzemenu en Terug brengt je naar deze lobby (`mpNaarLobby`); Leave the lobby gaat terug naar
  het Sandbox-scherm.
- **De pauze staat echt stil:** de rondes, de deuren en het spawnen van Co-op lopen op echte tijd (`pvpStap(realDt)`, dan
  `mpCoopStap`), omdat een potje samen niet op een pauze kan wachten. Solo hoeft dat niet: zolang het pauzemenu open is slaat
  `pvpStap` alles over (`pvp.solo && paused`), dus er komt in de pauze geen vijand meer uit een deur.
- **20% meer goud:** alleen verdien je meer, uit kills en overleefde rondes (`MP_SOLO.goudFactor`, 1.2, in `mpcGoudErbij`).
  De beurs blijft heel: het deel achter de komma spaart zich op in `pvp.coop.goudRest`, dus een ronde van 5 geeft 6 en vijf
  kills van 1 samen ook 6.
- **Highscore:** dezelfde als in Co-op, per keuze van vijanden (`mpcEindSleutel`); solo en samen tellen in hetzelfde lijstje.

## Testen

`node tools/mptest.js` speelt Co-op met drie vensters (de host en twee gasten, `--spelers 2` voor twee) en een nagebootste
ster: de host een verbinding per gast, Node geeft de berichten door. `--proef` loopt de vaste stappen na (de lobby met drie
slots, drie broeken, een vierde die geweigerd wordt, Start pas als iedereen Ready is, geen Duel met drie; in het spel drie
startplekken en iedereen ziet de anderen, een ton breken als gast, een treffer van de gast, een vijand die achter de tweede
gast aan gaat en hem raakt, de winkel met kopen, Give 5 gold aan de host en via de host aan de tweede gast, Ready van
iedereen en terug, Full Circle rondom voor en achter, twee doden met elk een revive-ton, de camera en de banner van een dode,
een revive voor een van de twee, iedereen dood, het eindscherm, R pas bij iedereen, Escape, en een gast die de lobby verlaat)
en meldt per stap OK of FOUT. `--duel --spelers 2` loopt het Duel na. Zonder `--proef` lopen simpele spelers op de vijanden
af, met `--taai` zonder dood te gaan, `--sterf gast,gast2` om de revive te zien, `--soorten bandiet,slang` voor een paar
soorten en `--shots map` voor plaatjes. `--net` meet per venster hoe goed elke andere Amir zijn echte baan volgt (per speler,
want de doorgestuurde gast loopt een sprong verder achter) en per gast de vijanden.


Voor de lobby is eerder een los script gebruikt met een nagebootste `Peer` die berichten tussen twee
vensters in een browsercontext doorgeeft via een `BroadcastChannel` (Host, Join, lobby, instellen, Ready, Start, Escape
naar de lobby, Leave). De echte PeerJS-server is vanuit de cloud van Claude niet te bereiken.

## De nieuwe winkel van Co-op (22-11-2026): tabs, kaarten, Undo en aftellen

Kop in de HTML: `// ---- Undo in de winkel van Co-op` en `mpcWinkelToon`. Ontwerp: optie A2 op het canvas "Amir winkel: twee
layouts" (rechts een paneel, links blijft de winkelkamer met de marktman zichtbaar).

- **Layout** (`#winkelui.coop`): het paneel staat rechts (64vw), de kamer links blijft zichtbaar onder een zacht verloop.
  Bovenin `Shop` en je goud (`#wkgoud`), dan de tabs (`#wktabs`, `MPC_WINKEL_CAT`: Spears of Sticks voor een stokspeler,
  Supplies, Charms & life, Team alleen met een teamgenoot). Elk artikel in `MPC_WINKEL` heeft een `cat`; een artikel met
  `nieuw: true` (nu de Pathfinder) staat als brede kaart bovenaan met NEW.
- **Kaarten** met een plaatje (`mpcBeeld`): de echte speer, de Pathfinder, de kalebas en Silver Pride uit hun eigen map, de rest uit
  `items/winkel/` (`MPC_IKOON_IMG`): Grok-plaatjes in de stijl van de winkelspullen (mat, aardetinten, met de speer en het gifflesje
  uit het spel), en de drie stokken zijn de echte stokken uit het spel, gekruist. Give 5 gold toont de goudstukken van de teller met
  de outfit van wie het krijgt: zijn naam en zijn kleuren als stipjes (`mpcGeefBeeld`, `MPC_SET_KLEUR`, `mpcSetKleuren`)
  (`MPC_IKOON`, `mpcStokIkoon`), plek voor echte art later.
- **Het zijpaneel** (`mpcInfoToon`): het item groot (`#wkinfobeeld`), sfeertekst, uitleg, **You carry** (`mpcDraagToon`: je
  speren in hand en op de rug zoals in de inventory, en je tas) en Buy (bij de Pathfinder "Buy another" als je er al een hebt).
  Zonder keuze toont hij het eerste artikel van de tab.
- **De marktman** zegt iets in de ballon links (`#wkzeg`, `mpcZeg`, de zinnen in `MPC_ZEG`): bij openen, kopen, de Pathfinder,
  Undo, te weinig goud en Ready.
- **Undo** (`mpcLaatste`, `mpcUndo`, `mpcUndoKan`, `#wkundo`): alleen je laatste aankoop, alleen bij deze marktman
  (`mpcWinkelIn` en `mpcWinkelUit` zetten hem op null, dus in Survival alleen wat je deze ronde kocht), en alleen zolang hij
  onaangeroerd is (`mpcUndoStand` legt het na het kopen vast: levens, gif, speren, `RUG_MAX`, Pathfinders). Give 5 gold is
  niet terug te draaien. Het goud komt helemaal terug.
- **Aftellen na Ready** (`MPC_WINKEL_WEG.aftel`, 3 s): het scherm blijft open na Ready. Is iedereen klaar, dan zet de host
  `C.vertrek` en stuurt `wkvertrek`; iedereen toont "Leaving in 3..." (`mpcVertrekToon`, ook in de banner). Not ready stopt het
  (de host stuurt `wkvertrek` met `aan: false`). Bij nul stuurt de host `winkelUit` (`mpcVertrekStap`, vanuit `pvpStap`, ook
  in de pauze van Co-op solo).
- **Wie al Ready is** (07-12-2026, op verzoek): heb je zelf Ready gedrukt, dan staat bovenin per speler een kaartje (`#wkteam`,
  `wkTeamToon`, elk beeld vanuit `pvpStap`, de DOM alleen als de stand verandert): groen met een vinkje en Ready, of Not ready.
  De banner noemt op wie je wacht bij naam ("Ready. Waiting for Sam..."). Niet in Co-op solo en niet in de episode (geen Ready);
  wel in het Duel.


## De outfits van Mkuki (22-11-2026)

Op verzoek: Amir met de speer is voortaan Mkuki, de basisskin van de speer-tribe, en met de stokken het oude tenue
met de leeuwenvacht. Dat geldt overal, niet alleen in Multiplayer: buiten Multiplayer is het je gekozen outfit (`broekNu`, `outfitEigen`; standaard Outfit 1, alleen
niet met `STOK_AAN` of in een level met `broekKeuze` of een eigen `skin`).

- **Hoe het tekent.** Een outfit is een "broekkleur" met `skin: 'mkuki'` (`MK_OUTFIT.lijst`). `broekBeeld` zoekt bij het
  oude frame het frame uit de skin (`mkSkinVan`: zelfde naam in `karakters/amir/mkuki_spel/`, via `_skinRel` uit SKIN) en
  kleurt de kleding om met de zonekaart ernaast (`mkLap`, `<frame>_zones.png`): per zone de doelkleur maal de helderheid
  van het frame gedeeld door die van de Mkuki-kleur (`MK_OUTFIT.vref`), dus licht en schaduw blijven. Per tekening en
  per speler, dus in Co-op kan de een Mkuki zijn en de ander met de stokken het oude tenue. Wat de skin niet heeft
  (de oude ren, de sluipaanval, de executie, de stokken, de schaduw) blijft het oude tenue.
- **Vooraf kleuren (`MK_WARM`).** Eerst kwam een outfit pas op kleur als een frame voor het eerst getekend werd: de
  zonekaart moest nog binnenkomen en het kleuren (13 ms per frame in de grote set) gebeurde midden in het spel, dus zag je
  een beweging eerst in Outfit 1. Nu:
  - `mkLap` is gesplitst: `mkZonen` doet het dure deel een keer per frame (welke pixel bij welke zone, helderheid, alfa,
    binnen de rechthoek), los van de outfit; een outfit inkleuren kost daarna 0,2 ms.
  - `mkSkinVoorladen` laadt de zonekaarten mee, en eerst het voorbeeld van de lobby (de idle uit de grote set).
  - In het menu (`mkVoorWarm`, 6 s na het openen, en bij de knop Multiplayer en in de lobby; elk beeld hooguit
    `MK_WARM_MENU` ms, `requestIdleCallback` kwam in het menu nooit aan de beurt): het voorbeeld van de lobby in alle zes
    outfits, dan elk frame voor de outfit van de vorige keer (`amir.mpoutfit`). Nagemeten: na 5 s staat het voorbeeld klaar.
  - In de lobby (`vachtLobbyStap`) elk frame voor de outfits die nu gedragen worden (`mkWarmTaken`), en de rest achter het
    laadscherm (`warmBouw`). Met de stokken ook het voorbeeld (`stokBank.staan[0]`) in alle zes outfits van de stoktribe.
  - `mkSkinLaad` zet elk pad om naar het volledige adres: `mkLosBeeld` bouwt zijn pad uit `img.src` (volledig), de
    voorlader uit een kort pad, en zonder dat waren het twee plaatjes en kwam het vooraf kleuren in het spel niet aan.
  - `tools/mptest.js` meldt FOUT op elk outfitframe van Mkuki dat pas in het spel gekleurd wordt; nu 0.
- **Het oude tenue na een haperende lijn (20-12-2026).** Rosa (Chromebook, Co-op) droeg een andere outfit maar zag
  vooral het oude tenue, de leeuwenvacht met de paarse broek. Vier oorzaken, alle vier pas bij een trage of haperende
  verbinding (haar ping was 6 tot 10 s, zie `notities/chromebook.md`):
  - Een frame van Amir dat opnieuw gevraagd werd (de herkansing `LAAD_OPNIEUW` of de waakhond `laadWaak`, met het
    volledige adres en vaak `?herh=n`) verloor zijn framenaam: `skinRel` kende alleen een kort pad zonder `?`. Dan gaf
    `mkSkinVan` niets en tekende `broekBeeld` het oude frame, het hele potje, en bij de teamgenoten ook (`pvpBron` stuurde
    `?herh=n` mee). Nagemeten met `node tools/mptest.js --spelers 2 --cb --kaart ishmul`: bij iedereen zo'n 13% van de
    beelden, vooral de ren. Nu leest `skinKort` het pad zonder het adres van het spel en zonder achtervoegsel, `skinPad`
    houdt `?herh=n` voor het nieuwe verzoek, `mkLosBeeld` en `mkZonen` knippen `?` eraf voor `_lijf.png` en
    `_zones.png`, `neerIs` en `neerMk` mogen een `?` na `.png`, en `pvpBron` haalt `herh` van wat het doorstuurt.
  - Kwam `lijst.json` van de skin een keer niet binnen, dan bleef de lijst leeg tot de pagina herlaadde, en was elk frame
    "niet in de skin": alles in het oude tenue behalve wat alleen Mkuki heeft (de val). Nu breekt `skinLijstHaal` een
    verzoek na `SKIN_LIJST.geduld` af en probeert het opnieuw (`SKIN_LIJST.wacht`, met `?herh=n`).
  - Mislukte een frame van Amir (klein en groot), dan viel `loadAny` en `loadQuiet` door naar de oude map
    (`amir runc/...`, bijna leeg) en bleef het frame daar kapot. Nu begint `ketenLaad` na 2, 6 en 15 s de lijst opnieuw.
    Zo ook de sprongframes (`jumpImg`, `jumpSpearImg`, die langs acht mappen zochten) en de speer op de grond
    (`spearImg`): daar bleef het laadscherm op wachten en ontbrak het frame het hele potje.
  - Speelt de een met de kleine set (de Chromebook) en de ander met de grote, dan stuurt ieder zijn eigen frames
    (`pvpBron`), maar de voorlader haalt alleen de skinframes van de eigen set. De skinframes van de ander kwamen pas in
    het spel, en zolang stond hij in het oude tenue (gemeten met `--cb gast --hapert`: de host zag de gast 9,7% zo) of
    zonder outfitkleur (het lijf en de zonekaart kwamen nog later). Nu neemt `mkSkinVan` het skinframe uit de eigen set
    (`KLEIN`, vooraf geladen en gekleurd), behalve als dat uit de set van het oude frame er al is (de voorbeeld-Amir in de
    lobby is de grote idle); de andere set laadt hij alleen als het eigen frame kapot is. De tekening geeft de maat zelf op.
    Zo ook de val van Mkuki (NEER, geen skin ervoor): `pvpBeeld` zoekt het valframe van de ander in de eigen `neerBank` op
    het pad zonder `klein/`, zodat hij het vooraf gekleurde frame krijgt (eerst bleef zijn val bij gemengde sets zonder kleur).
  - `tools/mptest.js --hapert` bootst de lijn na: de eerste keer hangt een op de drie frames van Amir 14 s en mislukt
    een op de drie. Daarna mag het oude tenue nog even voorkomen (een skinframe onderweg), en een outfitframe even
    zonder kleur (een zonekaart onderweg), maar de laatste 20 s geen van beide meer.
  - `tools/mptest.js` meet het nu bij elk potje: per venster en per speler hoe vaak `broekBeeld` het oude tenue gaf terwijl
    hij een outfit draagt, met de reden (geen framenaam, niet in de skin, skinframe laadt nog, geen lapje). FOUT boven 1%.
- **De zonekaarten** komen uit `tools/mkuki_spel_zones.py`: precies zoals `tools/mkuki_spel_bak.py` het frame bakt (speer,
  maskers, vuist), maar met het lijf in de zonekleuren. Bak je de skin opnieuw (een export uit de Mkuki animeer tool),
  draai dan ook dit script. `--check` kijkt eerst na of de lijven nog kloppen met de frames in de repo.
- **De zes outfits** (eerst neutrale namen, Outfit 1 tot 6; sinds 04-12-2026 met een naam die de opdrachtgever koos:
  1 Plainswalker, 2 Bone Tracker, 3 Red Herald, 4 Ember Chief, 5 Sun Seeker, 6 Crown Keeper. Het oude nummer staat als
  `log` in `MK_OUTFIT.lijst` en gaat zo naar de tester-log (`tlogInfo`), zodat de analyse in de Sheet vergelijkbaar blijft): 1 Mkuki zelf; 2 donkerbruine broek, zand schort, wit
  boven; 3 creme broek, witte schort, rood boven; 4 zwarte broek, oker schort, donkerrood en goud; 5 witte broek, ivoren
  schort, goud; 6 bordeaux met goud. Elk een eigen broekkleur, zodat je elkaar uit elkaar houdt.
- **De lobby.** `mpBroekLijst`: met de speer de outfits (`MP_OUTFIT`, bewaard in `amir.mpoutfit`, standaard mk1, mk3, mk4
  per slot), met de stokken de outfits van de stoktribe (`MP_VACHT`, `amir.mpvacht`; zie hieronder, vroeger de oude
  broeken `MP_BROEK_OUD` en `amir.mpbroek`). Wisselt je wapen, dan zet `mpBroekPas` je keuze
  om. Het bericht blijft `{t: 'broek', id}`. `MP_NAAM.kleur` heeft per outfit zijn opvallendste kleur (`stip`).
  `mpLobbyOpen` zet een level-skin uit (`skinZet(null)`): het menu houdt het laatst geladen level vast, en had dat een
  eigen skin (Test 90, Tau), dan gaf `mkSkinVan` niets en stond Amir in de lobby in het oude tenue in plaats van in zijn outfit.
- **De losse speer (MK_LOS, 22-11-2026).** De speer zit niet meer in het frame: `tools/mkuki_spel_los.py` bakt per frame
  het lijf zonder speer (`_lijf.png`), wat over de speer komt (voor-masker en vuist, `_boven.png`), de maskers van de speer
  (`_sm.png`, rood weg en groen achter) met hun zonekaarten, en `los.json` met per frame de speer uit de Mkuki animeer tool
  (hoek, midden, breedte, draaiing, spiegelen, achter). `mkLosBeeld` tekent speer achter, lijf, speer voor, boven.
  De speer is per soort: de gewone (`bron/amirspeer_<hoek>.png`) met het lint via `speerKleur`, of de Pathfinder
  (`bron/pf_<hoek>.png`) met zijn vaantje recht omlaag aan de knoop. Mijn eigen Amir draagt de soort uit `speerBlauw`
  (`mkSpeerNu`); een teamgenoot de soort uit zijn stand (`sp`, en `vw` de wind voor het vaantje, `mkSpeerZend`, alleen
  als het niet de gewone is). Het vaantje waait in de hand net als op de rug (`pfRugWind`): stil wiegt het, rennend
  waait het naar achteren. Zolang iets laadt het gebakken frame. Stel je de speer
  bij in de tool, draai dan met de export `mkuki_spel_bak.py`, `mkuki_spel_zones.py` en `mkuki_spel_los.py`.
- **De vuist in het bukken (25-11-2026).** In `bukken_hold_1-4_speer` en `bukken_in_8_speer` was de achterste vuist (die de
  speer bij de kin vasthoudt) weggegumd met het weg-masker van het lijf, en de vuistlaag (`_boven.png`) stond op een vaste
  plek: in de ademlus viel de vuist half of helemaal weg. Hersteld zonder de tool: het lijf is daar nu het speerloze
  Mkuki-frame (`bukken/bukken_hold_N.png`, zelfde lijf, 120 px naar rechts op het speercanvas) met zijn zonekaart, de
  boven-laag is de vuist daaruit, en de speer (`los.json`, `_sm.png`) is die van hold 1, verschoven met de vuist mee
  (hold 2: 1, -5; hold 3: 0, 4; hold 4: -1, 3; in_8: 0, -14). Het gebakken frame en de kleine set opnieuw. Let op: draai je
  `mkuki_spel_los.py` opnieuw uit de tool, dan komt de oude fout terug, tenzij de vuist daar ook goed staat.
  Nog over: in `bukken_in_6_speer` zit onder de kin een restje van de vuist (een overgangsframe van 35 ms).
- **De idle glad (23-11-2026).** De 20 Grok-frames van `idle/idle_sp` verschilden elk een beetje: nek en kralen
  veranderden van vorm en schort en broek wiebelden tot 5 px op en neer, terwijl in de oude idle alles vanaf de heup
  stilstaat. `tools/mkuki_idle_glad.py <mkuki-checkout>` maakt ze uit een lijf: frame 0 (bewaard in
  `karakters/amir/mkuki/idle/idle_sp/bron/` op claude/mkuki) bewogen zoals de oude Amir. Bovenlijf en hoofd met de
  optical flow van de oude frames (vanaf de riem uitlopend tot stil), de verre arm om schouder en elleboog met de
  hoeken van de oude arm (de hand op de heup rond frame 10), en een donkere buitenrand om lijf en arm zoals de oude
  Amir heeft. Het schrijft de spelframes met zonekaarten (groot en klein) en de bronframes in de mkuki-checkout,
  zodat de tool en een volgende bak hetzelfde zien. Draai je later `mkuki_spel_bak.py` en de rest opnieuw, dan
  komen deze frames vanzelf mee, want ze staan ook op claude/mkuki.
- **De voorste voet heel (22-12-2026).** In de 20 frames van `idle/idle_sp` was de voet op de plek van de speer
  weggesneden: de teen lag los en de hiel stond te hoog. `tools/mkuki_idle_voet.py` zet er de voet uit `idle/idle_ns` in,
  10 px opgeschoven op hele pixels (niets geschaald), met de naad onder de broekspijp, ook in de zonekaarten en `klein/`.
  Op claude/mkuki is de voet nog kapot: draai het script dus opnieuw na `mkuki_spel_bak.py`, `mkuki_spel_los.py` of
  `mkuki_idle_glad.py`.
- **Testen.** `node tools/outfittest.js map`: elke outfit in idle, ren en stoot naast het oude tenue, de losse speer
  tegen het gebakken frame (alleen randjes van de schacht mogen verschillen) en elke speersoort in zijn hand, en de sandbox.
  `node tools/mptest.js --proef --stokken gast2`: twee spelers Mkuki, een met de stokken.

### Silver Pride, het zilveren leeuwenhart (gebouwd, 22-11-2026)

`ZH`, `zhGebruik`, `zhStart`, `zhStap`, `zhTeken`, `zhTauNa`, `zhOpstaan`, `zhKVoor`, `zhOntwaakT`, `zhCarry`, `TEST_91`

Op verzoek van de opdrachtgever: een revive-item voor de stokspeler (de speerspeler krijgt later zijn eigen, de veren).
- **De winkel:** `zilverhart` in `MPC_WINKEL`, tab Team, `stok: true`, en alleen te zien met een teamgenoot (net als Give 5 gold).
  Prijs 35, 50, 65 (de derde keer is de laatste, daarna Sold out). Je draagt er een tegelijk (`ZH.max`, `zhCarry`); Undo kan zolang
  je hem niet gebruikte. Het beeld is `items/zilverhart/hart.png` met het leeuwenmedaillon linksboven (`leeuw_medaillon.png`, de
  Tau-kop in zilver); het icoon in de balk is `hart_icoon.png` met G. In een episode gaat het hart mee in de tas (`tas.zh`).
- **Gebruik:** ligt er een teamgenoot dood, dan drukt de stokspeler G (`zhGebruik`): Amir bukt even (`zhNeerT`, via `canDuck`), het hart
  ligt een halve Amir voor hem, klopt `ZH.puls` s in een cirkel zilverwit licht (zie Bijgesteld hieronder), die in de uitbarsting uiteenspringt in vonken, en dan komt de dode eruit: van
  `ZH.klein` naar normaal in `ZH.groei` s, met een zachte lichtzuil en een ring over de grond, geen flits. Tau brult tegelijk
  `ZH.tauBoven` Amir boven het hart (`zhTauNa`, dezelfde frames als de zonnestraal, wit met een koelere gloed). De uitbarsting klapt: de brul (`sounds/zilverhart_brul.mp3`) met de klap (`sounds/zilverhart_klap.mp3`) eronder, een witte klap met een schokgolf vanuit het hart, een korte witte flits over het hele beeld en het beeld schudt (`ZH.schok`, `ZH.stop`, `ZH.flits`), bij iedereen die het ziet.
- **Het netwerk:** het bericht `zh` (`{voor, x, h}`, in `MP_DOOR`) gaat naar iedereen; ieder speelt het zelf af. De dode staat op zijn
  eigen scherm op (`zhOpstaan`, precies op het hart, net als bij `symPak`), met `invuln` en `zhOntwaakT` op `ZH.onkw` (3 s). Zolang
  zijn stand nog niet binnen is, tekent `pvpTekenEen` het lijk niet meer, en hij groeit via `zhKVoor`.
- **Geen abilities** zolang `zhOntwaakT > 0`: geen rol, duw, woede, stof, grondklap, lage slag, blok, meditatie of kalebas. Gewoon slaan mag.
- **Test 91: Silver Pride** (in Test levels sticks): een oefenteamgenoot in de kleuren van de mentor ligt voor je, G speelt het af, het hart
  is daar onbeperkt en na `ZH.dummyStaat` s valt hij weer om. Proef: `node tools/zilverhart_test.js [map]` en
  `node tools/mptest.js --zilverhart --stokken host`.

**In Co-op solo (23-11-2026):** op verzoek staat Silver Pride ook in de winkel van Co-op solo, daar voor elk wapen
(`mpcWinkelVoorMij`) en voor jezelf (`mpcZhZien`). Eigen prijs `prijsSolo` 50, 80, 110 (een self-revive is meer waard dan
een teamgenoot terug; de derde keer is de laatste) en eigen tekst `uitlegSolo` (`mpcUitleg`). Ga je dood met een hart in de
tas, dan is het geen game over: `zhSoloStap` (in `mpcDodenStap`, voor `mpcEinde`) laat na `ZH.soloWacht` (2 s) het hart
vanzelf kloppen op je lijk (`zhStart` met `voor` jezelf), en met de uitbarsting sta je op (`zhOpstaan`) met een leven en
`ZH.soloOnkw` (4 s) onkwetsbaar; de abilities mogen dan wel (`zhOntwaakT` blijft 0), zodat je met een rol weg kunt komen.
G blijft in solo van de woede (`zhToetsMag`); het icoon in de balk staat altijd klaar.

**Bijgesteld (23-11-2026):** de bol is weg; nu een cirkel zilverwit licht vanuit het midden van het hart, naar buiten zwakker,
die met de slag opzwelt (`ZH.licht`, `ZH.lichtA`, `ZH.slagA`). Het afstellen gebeurt niet in het spel maar in een
losse tool (een artifact van de opdrachtgever, de Silver Pride tuner) die hetzelfde effect nabootst; de getallen daaruit gaan in `ZH`.

**De hartslag en de brul (23-11-2026, uit de tool):** het oude geluid had maar een slag, gerekt. Nu is het een echte lub-dub
(`sounds/zilverhart_slag.mp3`, geknipt uit de ElevenLabs-opname) die per slag opnieuw klinkt, met een afstand die van `ZH.tempoA`
(1,15 s) naar `ZH.tempoB` (0,45 s) loopt binnen `ZH.puls` (3 s): steeds sneller tot de uitbarsting (`zhSlagTijden`, in `zhStap`).
Het licht en het hart (`ZH.pomp`) zwellen op dezelfde tijden op (`zhSlagNu`, lub op `ZH_LUB`, dub op `ZH_DUB`). De brul is weer aan:
de brul van Tau lager gestemd, met een dreun eronder en galm (`sounds/zilverhart_brul.mp3`), op `ZH.brulVol` 4. De klap is een eigen
dreun met een glinstering (`sounds/zilverhart_klap.mp3`); de klap van de zonnestraal (`zegelontdek.mp3`) zei "miss" (het is de
misser van de kooiman). Alle drie spelen op de gedeelde AudioContext (`zhKlank`): boven 1 gaat het volume een compressor in en dan
een begrenzer, zodat harder ook harder klinkt zonder te kraken. Later op verzoek: de klap uit (`ZH.klapVol` 0, alleen de brul) en
het beeld schudt harder (`ZH.schok` 0,7).

### Impundulu Seed, het zaad van Torch (25-12-2026, nieuw effect en nieuwe naam 27-12-2026)

`phoenix` in `MPC_WINKEL` (`vuur: true`), `IMP`, `ZHP`, `ZHR`, `zhPlant`, `zhBid`, `impAchter`, `impVoor`, `impVloer`, `impWeg`, `impRitueel`, `ZH.beeld`, `ZH.icoon`, `zhZaadImg`, `impVleugel`, `MPC_REVIVE`

De revive van wie met de fakkel speelt, met dezelfde prijzen als Silver Pride (35, 50, 65 en solo 50, 80, 110). Eerst heette hij Phoenix Seed; de Impundulu is de bliksemvogel uit Zuid-Afrikaanse
verhalen. In de code heet hij nog `phoenix`. Hij zit in dezelfde tas als het hart (`zhCarry`) en in dezelfde lijst (`zhLijst`); `z.vuur` (en `v: 1` in het bericht `zh`) zegt dat het dit zaad is, `mpVuurVan(p)` beslist bij de iconen van een teamgenoot.
- **Vooraf planten**: `zhPlantLeg`, `zhPlantWek`, `zhPlantStap`, `zhPlantTeken`, `zhVuurstoot`, `zhPlantMeld`. G plant het zaad voor zijn voeten, ook solo.
  Ongeplant doet het niets, ook niet als je zelf valt (`zhZelfKlaar`, in `reviveZelfKan`, dus dan is het game over als niemand meer leeft).
  - Zelf dood: na `ZH.soloWacht` vanzelf (`reviveZelfStap`), op de plek van het zaad. Een teamgenoot: nog eens G (`zhPlantWek`), van elke afstand. Ligt er niemand, dan pakt G naast het zaad het weer op.
  - Geplant blijft `zhCarry` 1 en is `zhPlant` gezet; pas als hij afgaat telt de tas af. Winkel, Undo en verkopen weten dus van niets. De anderen lezen de plek uit de stand (`zp`), en een herverbinding bewaart hem.
  - Einde van een ronde, of naar de winkel, de arena of een volgend level: terug in de tas (`zhPlantStap`). Lig je dan dood, dan blijft hij liggen tot je weer staat. In een Co-op episode telt een level als een ronde.
  - De herinnering aan het begin van de ronde staat boven de actiebalk (`zhPlantMeld`), want `flashHint` zit in The Raid achter de balk van de poort. Het vakje gloeit zolang hij niet geplant is, en als je een teamgenoot kunt wekken.
- **Het effect** (`IMP`): 3,8 s opbouw (`opbouw`, met de hartslag van `zhSlagTijden`): het lijk brandt tot as, een smeulend spoor met vonken loopt over de grond naar het zaad, wortels van licht groeien de grond in, het wordt donker. Dan de
  bliksem, een vuurzuil en grondvuur (de vellen van `VF`), en hij verschijnt gloeiend (`zhAsAlfa`, `impBeeld`) met twee vleugels van vlammen op zijn rug, die met hem meelopen en uitdoven. Geen leeuw en geen brul.
  Waar de vleugels op zijn rug vastzitten verschilt per wapen (`IMP.vlPlek`, gekozen met `impWapen`), want elke Amir staat anders in zijn beeld. Tom stelde ze af in het bord "Vuurvleugels plaatsen" (artifact buiten het spel, 29-12-2026); rennen heeft geen eigen plek.
  Tom stelde de getallen af in het bord "Impundulu Seed tuner" (artifact buiten het spel, stand van 27-12-2026: de standaard); de namen in `IMP` zijn dezelfde. `impAchter` tekent achter Amir (in `zhTeken`), `impVoor` over alles heen (in `zhTauNa`).
- **Niets hangt in de lucht**: `impVloer` loopt vanaf het zaad de vloer na per 8 px, van trede tot trede (`vsTrapH`, net als het vuur op een trap), en `impWeg` doet dat van het lijk naar het zaad. Grondvuur, gloed, wortels en as volgen die vloer en stoppen
  bij een ravijn, een muur of de rand van een galerij; elke trede heeft zijn eigen strook. Over een gat ligt geen spoor, daar springen alleen de vonken over. Op planken of een brug (`impVast`) blijven de wortels in het hout (`IMP.plank`).
- **Een teamgenoot wekken** (`ZHR`, `zhBid`): Amir staat 2,1 s stil met de fakkel in twee handen, alsof hij bidt (set `bid`, `tools/vuuramir/bid.py`), in de lichtbol van Bennu (`bnBolTeken`, goud) en onkwetsbaar; vijanden worden niet weggeduwd. Een straal met
  lichtbolletjes gaat van zijn fakkel naar het zaad en tegelijk trekken bolletjes van de gevallene over de grond erheen. `d: 1` in het bericht `zh` zegt dat iemand bidt (`z.door`), zodat iedereen de bol en de straal ziet. Hij kan het niet starten in de lucht of midden in een aanval.
- De vuurstoot (`zhVuurstoot`) duwt bij het opstaan mensen en hyena's weg zonder schade, bij wie de vijanden bestuurt; niet de slangen, schorpioenen en bazen.
- **Geluid** (`IMP_KLANK`, `sounds/impundulu/`, uit `tools/impundulu_geluid.sh`): het knetterende spoor, de donder en het vuur op de inslag, de vleugels, en Amir die de naam zegt: zacht als hij bidt (`bid`), geroepen als hij zelf terugkomt (`op`). De hartslag is die van Silver Pride.
- **Beeld**: `items/phoenix/`: `zaad.png` en `zaad_icoon.png` (het zaad met de slapende vogel; Tom koos nummer 2 van drie, `KEUZE` in `tools/phoenix_item.py` wisselt) en `vleugel.webp` (12 stappen van uitdoven, 4 x 3 vakken van 260 x 340,
  de schouder op x 246), geknipt uit de vuurvogel in `bron/`. De vuurvogel en de beelden van het bidden zijn schermopnames van 27-12-2026; downloadt Tom de originelen, dan gaan die ervoor in de plaats.
- Proef: `node tools/vuurcity_test.js [map] raid winkel` (solo, en het wekken met een schijnspeler) en `node tools/mptest.js --vuur gast --spelers 2 --deel winkel` (samen, ook `host`; vraagt veel geheugen).

### Feathers of the Bennu, de veren van de speerspeler (Test 94, 23-11-2026)

`BN`, `bnGebruik`, `bnStap`, `bnTekenAchter`, `bnTekenAmir`, `bnBol`, `bnZoemStart`, `bnKleurWissel`, `bnDummy`, `TEST_94`

Op verzoek van de opdrachtgever: de tegenhanger van Silver Pride voor Amir met de speer (Mkuki). Nu alleen in Test 94 (Test levels),
nog niet in de winkel van Co-op en nog niet over het netwerk.
- **Het verloop (G):** Amir zakt op een knie en pakt drie veren van zijn heup, legt ze op zijn hand met de andere hand erop en sluit zijn
  ogen (frame 44: de veren gloeien, een zachte zoemtoon zwelt aan), opent ze (frame 52: een flits met stralen, de ogen gloeien egaal
  zonder pupil zoals bij Aang) en blaast (frame 70). Vanaf het begin staat er een luchtbol om hem heen (altijd om zijn hele lijf, `bnBol`),
  hij is onkwetsbaar en staat vast (`bnVast` in `amirVast`). Bij het blazen zet de bol uit, er draaien zes veren om hem heen (de drie
  Grok-veren uit `verenset.png`, elk 49 standen van een draai om de lengteas) en de windvlaag van het spel steekt op (`startGust`, de kant
  op van de teamgenoot). Als de bol verdwijnt (`bnVlaagT`) komt een flinke vlaag met de roep van de Bennu (`sounds/bennu_vlaag.mp3`),
  de veren waaien weg en de teamgenoot staat verderop, op een veilige plek en niet per se in beeld, weer op. Daarna nog `BN.naOnkw` s
  onkwetsbaar. De muziek gaat zolang naar `BN.muziekDemp`.
- **Beeld:** `karakters/amir/mkuki_spel/bennu/`: `lijf.png`, `veer.png` (de veren in zijn hand, grijs), `oog.png` (het wit van de ogen),
  78 frames in 13 kolommen van 218x334, en `meta.json` (per frame het midden van de veren, de ogen en de omtrek van zijn lijf). De frames
  komen uit twee Grok-clips (posts 050ea3a1 en f216f556); de veren en de ogen worden live gekleurd. Alle effecten (bol, lichtstrepen,
  stipjes, gloed, flits) worden getekend in de maat van het afstelbord en met `bnZet` op Amir gezet.
- **Kleuren:** `BN.kleuren` (Pink, Opal, Light blue, Lilac, Gold, Silver); in Test 94 wisselt K. Pink is de keuze van de opdrachtgever.
- **Geluid:** `sounds/bennu_blazen.mp3` op frame `BN.blaasFrame`, `sounds/bennu_vlaag.mp3` bij de vlaag (allebei ElevenLabs), de windvlaag
  van het spel (`playWind` via `startGust`) en een zoemtoon in WebAudio (`bnZoemStart`, `BN.zoemToon`).
- **Instellingen:** uit het afstelbord "Feathers of the Bennu" (artifact), met de waarden van de opdrachtgever op 23-11-2026 (`BN`).
- **Bijgesteld (23-11-2026):** Amir in de animatie was 11% kleiner dan zijn gewone beeld: `bnZet` en `bnBolWereld` namen een frame van
  321,5 px als `CHAR_H`, maar het gewone beeld van Amir is 279 eenheden hoog bij `CHAR_H` 251. Nu `BN.amirPx` (289), zodat hij even groot
  blijft (de bol en de veren groeien mee). En in de bol staat hij echt vast: een slag van een bandiet of de duw van een schildbandiet zette
  `knock` ook als hij onkwetsbaar was, en dan schoof hij weg; nu is `knock` 0 en `world` de plek van het ritueel zolang `bnActief()`.
- **Test 94** (Test levels): de oefenteamgenoot ligt op `level.bennu.x`, ver voor je; hij staat op als de veren aankomen, blijft
  `BN.dummyStaat` s staan en valt weer om. Geen vijanden (`vredig`), dus het terugduwen van vijanden door de bol zit er nog niet in.
- **Nog te doen:** niets meer uit deze lijst; de winkel, het netwerk en de bol als schild zijn gebouwd (zie hieronder, "Live in Co-op").

### Live in Co-op: de zelf-revive en de veren (23-11-2026)

`reviveZelfStap`, `reviveZelfKan`, `reviveOnderweg`, `mpcReviveKomt`, `bnCarry`, `bnVan`, `bnZelfStart`, `bnRitueelStap`, `bnSchild`, `bnBolWereld`, `bnTik`

Op verzoek van de opdrachtgever:
- **Zelf terug, ook met teamgenoten.** Lig je dood met een hart of de veren in de tas, dan gaat het na `ZH.soloWacht` (2 s)
  vanzelf, bij iedere speler zelf (`reviveZelfStap`, naast `zhStap`, niet meer alleen bij de host in solo). Het hart klopt op
  de x en de hoogte van je lijk (`zhStart` met `zelf`, het bericht `zh` met `zelf: 1`), je staat daar op met een leven,
  `ZH.soloOnkw` onkwetsbaar en met je abilities (`zhOpstaan(x, h, zelf)`). Brengt een teamgenoot je intussen al terug
  (`reviveOnderweg`), dan blijft je eigen item in de tas. Leeft je teamgenoot en lig jij niet, dan werkt G zoals eerst.
- **Geen game over zolang het kan.** De stand zegt `rz: 1` als je nog terugkomt; de host kijkt in `mpcDodenStap` met
  `mpcReviveKomt` voor hij `mpcEinde` aanroept. `zhSoloStap` is weg.
- **De veren in de winkel.** `bennu` in `MPC_WINKEL` (tab Team, `speer: true`, 35/50/65, solo 50/80/110), het plaatje
  `items/bennu/veren.png` en het icoon `veren_icoon.png` (`tools/bennu_item.py`, de drie veren uit `verenset.png` in roze).
  Silver Pride is weer alleen van de stokken, ook in solo (`mpcWinkelVoorMij`): met de speer krijg je de veren. In een
  episode gaan ze mee in de tas (`tas.bn`).
- **Het netwerk.** G (`bnToetsMag`, `bnGebruik`) stuurt `bn` (`{voor, x, h, f, dir, kl}`, in `MP_DOOR`); ieder speelt het
  ritueel af in `bnAnder` (`bnVan`), getekend op de plek van de blazer in zijn kleur (`bnCur`), en `pvpTekenEen` tekent zijn
  gewone beeld zolang niet (`bnTekentAnder`). Wie dood ligt staat op zijn eigen scherm op als de veren aankomen (`bnWekT`), waar
  hij lag, zoals na het hart (3 s onkwetsbaar, zonder abilities).
- **Zelf met de veren** (`bnZelfStart`, `bnZelfStap`, `bnZelfTeken`, `bnZelfAlfa`, `BN.zelf`; bijgesteld op verzoek): geen knielen
  en geen bol. Drie veren gaan gloeien op het lijk (`gloei`), de lucht tilt ze rustig op terwijl het lijk vervaagt (`op`), ze
  zweven wiegend in een boog verderop (`vlucht`, met de vlaag van het spel) en daar fadet hij weer levend in terwijl ze om hem
  heen dwarrelen (`in`). De plek kiest de dode zelf (`bnZelfDoel`): `ver` weg van de dichtstbijzijnde vijand (anders naar een
  levende teamgenoot), binnen de wanden, niet in een ravijn, op `terrainH`; hij gaat mee in het bericht (`tx`, `th`).
- **De bol houdt alles buiten** (`bnSchild`, elke stap in `bnStap`, voor elke bol die loopt). `bnBolWereld` rekent de bol om
  naar de wereld (x 1:1, hoogte gedeeld door de schaal). Een vijand uit `straatVijanden()` met zijn voeten in de
  bol schuift terug naar de rand en zijn `knock` naar binnen vervalt (alleen bij de host, die de vijanden bestuurt). Een
  kruisboogbout, dolk of gifbal die erin vliegt houdt op aan de rand met een rimpeling (`bnTik`), ook bij een gast,
  want die vliegen daar zelf. De blazer was al onkwetsbaar in de bol.
- **Proef:** `node tools/mptest.js --bennu --spelers 2`.

## De outfits van de stoktribe in Co-op en Survival (23-11-2026)

Op verzoek: een speler met de stokken kiest in de lobby (Co-op met 2 of 3, Co-op solo en City Survival) niet meer uit de
oude broekkleuren maar uit de zes outfits van de stoktribe, broek en leeuwenvacht samen (`VACHT.outfits`, zie "De outfits
van de stoktribe" in `notities/stokken.md`): Homefinder, Ice Warder, Dawnbreaker, Firedancer, Moss Cleaver, Show Stopper, Cinder King.
Met de speer blijven het de outfits van Mkuki.

- **De lijst.** `MP_VACHT` (in plaats van `MP_BROEK_OUD`), bewaard in `amir.mpvacht`. `MP_BROEK` is `MP_VACHT` plus
  `MP_OUTFIT`, dus `mpBroekNaam` geeft de naam in Title Case, ook op het kaartje van het team. Het bericht blijft
  `{t: 'broek', id}`; een nieuwe gast krijgt de outfits van de anderen in `pvpGastErbij`, net als de broek eerst.
- **Standaard per slot** (`MP_VACHT_STANDAARD`): de host Homefinder, de eerste gast Firedancer, de tweede Ice Warder.
  Drie andere broeken (paars, ossenbloed, indigo) en drie andere vachten (tawny, goud, wit), zodat je elkaar in een
  gevecht meteen uit elkaar houdt. Paars en indigo liggen dicht bij elkaar, maar daar staan de tawny en de witte vacht
  tegenover. Moss Cleaver (olijf) was het alternatief voor de derde; de asgrijze vacht lijkt dan op de witte niet.
- **Tekenen.** `broekKleurVan` kent de outfits: Homefinder is het tenue zoals het is (geen lapje), de andere `vachtKl(id)`.
  Zo gaat het overal vanzelf: je eigen Amir (`broekNu`), een teamgenoot (`pvpTekenEen`), de lobby (`mpAmirTeken`). Het
  naambordje en het kaartje krijgen de kleur uit `MP_NAAM.kleur` (de broek; bij Dawnbreaker het blond van de vacht).
- **Geen haperingen: gebakken maskers (`VACHT_BAK`).** Eerst rekende `broekLap` per frame het vachtmasker en het
  broekmasker uit, de eerste keer dat het frame getekend werd: 30 tot 40 ms per frame per outfit (gemeten in Chromium),
  dus een hapering bij elke nieuwe beweging, maal het aantal stokspelers. Nu:
  - `tools/vacht_bak.js` bakt per frame dat een stokspeler kan tonen (de stokken, ook goud en klauw, de lage zwaai, de
    bewegingen, de idle) het masker in `karakters/amir_vacht/<frame>`: rood de broek (0 tot 255), groen de vacht, alleen
    de rechthoek om die twee; `lijst.json` geeft per frame die rechthoek. Het script roept `broekMaskers` uit het spel zelf
    aan, met `skinZet(null)` (het opstartlevel heeft een skin, en dan ging `src` van een Amir-frame naar die skin).
    `tools/vacht_bak_pak.py` pakt ze daarna in met een palet (exact): 917 maskers, 1,2 MB.
  - De stokskins (05-12-2026): ook `stokken_ardhi` en de vier Kovu-sets worden gebakken (2404 maskers, 2,4 MB). Het
    vachtmasker van een skinframe komt van het gewone frame in `stokken/` (`basisVan`), en alleen waar de pixel in beide
    frames gelijk is: de witte botstok van Lion Claw (en de botklauw van Ardhi) viel anders in het bereik van de vacht en
    kleurde mee met de outfit, het duidelijkst bij Cinder King (`s: 2.3`, de stokken werden rood). De broek rekent het
    skinframe zelf.
  - `broekLap` met een masker kleurt alleen nog die rechthoek (`broekKleur`, zonder losse arrays per pixel): 2 tot 5 ms.
    Zonder masker (een nieuw frame) rekent hij het zoals eerst (`broekMaskers`).
  - De lapjes van een outfit staan op de framenaam (`img._skinRel`), niet op het plaatje: het plaatje van een teamgenoot
    (`pvpBeeld`, een eigen Image) en de kleine set krijgen hetzelfde lapje (`lap.w`, `broekBeeld` schaalt). Niet als een
    skin dat frame vervangt (`skinPad`).
  - Vooraf kleuren: in de lobby elk beeld 4 ms (`vachtLobbyStap`, `VACHT_LOBBY`) voor de outfits die nu gedragen worden,
    en wat er dan nog over is achter het laadscherm (`vachtWarmTaken` in `warmBouw`). Wisselt iemand van outfit, dan gaan
    de lapjes van een outfit die niemand meer draagt weg.
  - Nagemeten (Co-op solo, Chromium op 2 cores): laden met een outfit 22,7 s, met Homefinder (niets te kleuren) 23 s;
    eerst, zonder de lobby, 32 s. In het spel komen er geen nieuwe lapjes meer bij (`tools/mptest.js` meldt het).
- **Testen.** `node tools/mptest.js --spelers 2 --stokken host,gast` (of met drie spelers) kijkt na: de standaard per slot,
  iedereen dezelfde outfits, het kaartje, een keuze die bij iedereen aankomt, de lapjes vooraf gekleurd, geen paars in de
  broek over (alle frames, alle outfits: paars dat precies zo bleef binnen 3 px van de omgekleurde broek of een los stuk van
  150 px, hooguit 3%; nu hooguit 2%), en de nieuwe lapjes in het spel. Op deze testmachine (2 cores) crasht een venster met
  drie spelers, ook zonder deze wijziging; met twee spelers is alles OK.
- **Opnieuw bakken** na nieuwe of andere frames van Amir, of een wijziging aan `vachtMasker`, `broekMaskers`, `BROEK` of
  `VACHT` (zaad, groei, eiland): `node tools/vacht_bak.js` (met `--alleen <pad>` voor een deel), daarna
  `tools/gen-offline-manifest.py`.


## De winkel als kamer (24-11-2026)

De winkel van Co-op is geen paneel meer maar de winkelkamer zelf (ontwerp in het project: `claude/winkel_c_ontwerp.md`).

De inrichting staat in de kamers met diepte (notities/kamers.md). Schuif je daar de toonbank, kijk dan ook `KIV.plekDiep` na.
Opent E bij de toonbank de winkel en staat Amir in een kamer met `winkel` (`wkkKan`), dan gaat `wkk.aan` en krijgt
`#winkelui` de klasse `kamer`: het oude paneel is weg, het spel loopt door (`paused = false`, de toetsen kiezen alleen), zodat
de marktman en de teamgenoten bewegen.

- **Tekenen** (`wkkTeken`, vanuit `winkelAchter` in plaats van de planken van de kamer): de uitstalplek op `winkel.x + WKK.standX`.
  Voor de categorie met `stand: 'rek'` het wapenrek uit de stad met de speren rechtop (of de stokken als plaatje), anders een
  plank van de winkel (`plank_touw.png` via `winkelMetSchaduw`, breder en leeg, `wkkPlank`). De bordjes, de prijslabels en de
  gloed van het gekozen ding gaan in `wkk.na` en worden in `binnenNa` na het schemer getekend (`wkkNaTeken`), anders dimt de
  kamer ze. Voor de muis bewaart `wkkScherm` per ding en bordje de rechthoek op het scherm (de transformatie van het moment).
- **Niets onder het doek** (26-11-2026): de bordjes hangen in een blok van twee bij twee (`WKK.bord.kol`), de bovenste rij aan
  de balk, de onderste aan de bovenste. Elk beeld leest `wkkDoekRand` de linkerrand van het doek (DOM) en rekent die terug
  naar de tekencoördinaten; staat de uitstalplek te ver naar rechts (een gast, wiens camera zijn eigen Amir volgt, zag Team
  onder het doek verdwijnen), dan schuiven de uitstalplek en het blok naar links tot ze `WKK.marge` naast het doek staan.
- **Wat waar ligt**: `WKK.waar` (artikel naar categorie). Het bordje **Upgrades** (29-12-2026, eerst Charms) heeft wat Amir zelf sterker maakt: zijn skill (Full Circle, Ground slam of Shoulder slam), Extra life en Gris-gris. In het doek en boven het pijltje staat daarom **Enhance** en niet Upgrade. Torch heeft een eigen bordje **Torch** met de twee fakkels en de kalebas. Een artikel met `eis` dat zelf niet op een uitstalplek ligt is een upgrade
  van zijn ouder en staat in het doek als boompje onder dat ding, een regel per upgrade met naam en prijs, Owned of een slot (`wkkOuder`, `wkkUpgrades`). Op het rek of de plank hangt aan het prijslabel van zo'n ouder een rond plaatje met een gouden pijl en het aantal open upgrades; heb je de ouder en kun je er een kopen, dan pulseert het en staat er Enhance goud boven (kun je er nu geen kopen, dan staat het er klein en gedempt), alles gekocht is een vinkje (`wkkUpStand`, `wkkUpTeken`, 04-12-2026). Links en rechts lopen ook door de upgrades: het ding, zijn upgrades, dan het volgende ding (`wkkToets`): Full Circle: more damage en all around, Ardhi's Roots.
  Give 5 gold staat bij Team, een keer per teamgenoot.
- **Besturing** (`wkkToets`): links en rechts kiezen, omhoog en omlaag (of Q, Tab) wisselen de categorie, Enter of spatie koopt,
  Backspace is Undo, R is Ready; Escape en E sluiten zoals altijd.
  E bij de deur naar de straat (de sierdeur rechts) is ook Ready (`WK_DEUR`, `wkDeurE`): de eerste E vraagt "Ready to leave?"
  (een hint en een label boven de E), een tweede E binnen 3 s zet Ready; ben je al Ready, dan is E daar meteen Not ready.
  `tools/mptest.js --proef --winkeleerst` kijkt het na. In een winkel met diepte zonder Water Court (Five Lives): `kwKlaarDeur`, `notities/kamers.md`.
  Duka verspringt niet meer bij het in- en uitgaan: `mpcWinkelIn` en `mpcWinkelUit` roepen `winkelGeheimZet` met `houd`, zodat
  hij staat waar hij stond (alleen na een betrapping begint hij opnieuw op zijn plek). De muis: hover en klik kiezen, een dubbelklik koopt (`mpcDubbelKlik`, een enkele klik nooit), een
  klik op een bordje wisselt (`pointermove`/`pointerdown` met capture).
  Het ronde upgradeknopje boven een ding (`wkkUpTeken`, raakbaar via `wkkUpRaak` en `wkk.upKnop`): een klik kiest het ding,
  een tweede klik (hoe lang erna ook, en ook op het woord Enhance) opent de vraag `wkkVraag` ("Buy the next upgrade for N gold?", OK of No): de eerste upgrade die je kunt kopen
  (`wkkVolgendeUp`); kan het niet (te weinig goud, eerst het ding zelf), dan geen vraag maar het doek op die upgrade en de
  reden. OK koopt hem zoals Buy (`wkkVraagJa`), No, Escape, N of een klik ernaast sluit (`wkkVraagDicht`), Enter is OK.
  Zijn er nog twee of meer upgrades open, dan staat eronder **Buy all three** (of **Buy both**) met de som van de prijzen
  zoals ze na elkaar gekocht worden (`wkkAllesUps`; niet bij een keuze met `sluit`). Te weinig goud: de knop is dof en een
  klik koopt niets, hij schudt en de vraag zegt "Not enough gold" (`wkkVraagAlles`); anders koopt hij ze na elkaar zoals Buy,
  en Undo neemt alleen de laatste terug. Gevraagd door Tom op 14-12-2026.
  In het doek koopt een tweede klik op een gekozen upgraderegel hem ook, hoe lang erna ook (het ding zelf bovenaan: een dubbelklik); daarom staat de upgradelijst
  vast onderaan boven een prijs met een vaste hoogte (`.metups`), zodat de regel niet verspringt tussen de twee klikken.
  De upgrades staan altijd heel in beeld: past de uitleg er niet boven, dan krimpt zijn letter (`wkkPas`, tot 11 px) en
  daarna scrollt hij. De speren met een kracht hebben voor het doek een korte tekst (`speerKrachtTekst(soort, true)`).
  Na een nieuw artikel, een nieuwe upgrade of een langere uitleg: `node tools/winkel_doek_test.js`.
- **Het doek** (`#wkkamer`, `wkkToon`): naam, upgrade-label, uitleg, citaat, de upgradelijst met een hover-kaartje (`wkkTip`),
  de prijs, en de knoppen Buy, Leave, Ready en Undo. De regel bovenin (`.wkk-bericht`) spiegelt `#wkuitleg` en `#wkvertrek` van de
  oude winkel. Kopen, Undo en Ready zijn ongewijzigd (`mpcWinkelKoop`, `mpcUndo`, `mpcKlaarDruk`); `mpcWinkelToon` vult het oude
  paneel nog (verborgen) en roept daarna `wkkToon`.
- **Zonder winkelkamer** (het Duel, `pvp.dw`) blijft het scherm met tabs en kaarten.
- **Buiten Co-op** is het dezelfde kamer, met een winkelstaat voor een speler (`wkSolo`, zie "buiten Co-op" in `notities/stad.md`).
- **Onderdelen**: `design/winkel_ui/` (doek, label, knop, munt uit Grok, bronvel in `bron/`), lettertype Bree Serif
  (`design/fonts/bree-serif.woff2`, OFL). `tools/winkel_mockup.js` tekent de oude mockup na.
- **Open**: de stipjes van teamgenoten boven wat zij bekijken (nog geen netwerkbericht), de marktman die naar het rek loopt, eigen
  uitstalplekken voor Charms en Team (nu ook een plank), citaten voor artikelen zonder citaat. De stap in `mptest.js --proef` die
  alle kaarten tegelijk verwacht klopte al niet meer sinds de tabs (22-11) en faalt nog steeds op dezelfde manier.

## Kivuli, de reizende handelaar (25-11-2026)

Bij een op de vier winkelbezoeken van Co-op Survival (niet in de Co-op episode, en niet op The Raid: daar staat hij bij de tempel) staat Kivuli in de winkel en is Duka er nog niet.
Welk bezoek dat is gaat met een knikkerzak van acht, twee raak (22-12-2026, was zes; `C.kivZak`, een verse zak per potje), dus twee bezoeken
achter elkaar kan, en een hele reeks zonder ook. Vroeger kwam hij alleen bij het eerste bezoek; dat kan nog met **Kivuli comes**.
De host besluit het in `kivBesluit` en stuurt het mee met `{t:'winkel', g, kv}`; `mpcWinkelIn(geheim, kv)` zet het bij
iedereen op (`kivStart`). Lobby: **Kivuli comes** (`kivVaak`: 1 in 4 shops, Every shop, First shop only), **Kivuli in the shop** (Random, At the counter, Walks in, Flips a coin, Off) en
**Duka after Kivuli** (Sometimes, Always, Never); Random en Sometimes gaan met een knikkerzak (`kivZak`).

- Versie 1: hij staat al in de kamer, loopt een stukje naar de toonbank en kijkt over zijn schouder naar het team.
- Versie 2: de kamer is leeg; komt iemand bij de toonbank (`KIV.plek[2].nadert`), dan zegt de host `kivin` en komt hij
  door de deur rechts binnen (`kivDeur`; in een kamer met diepte dezelfde deur als die van jou)
  en leunt bij de muur. Weggaan doet hij in elke versie door die deur.
- Versie 3: zonder kap aan de toonbank; als het team binnen is zet hij zijn kap op en gooit hij een muntje op.
- E bij hem (`binnenEBij` soort `kivuli`, `kivPraat`): zijn jas gaat open (wat je zelf ziet zolang jouw winkel open is) en
  de winkel opent, nog in de indeling van Duka, met alleen zijn voorraad (`wkkZichtbaar`): altijd de kalebas en 2 of 3
  andere dingen zonder eis. Elk ding is er een keer en iedere speler koopt er een; de kalebas is er een voor het hele team
  (24-12-2026, zie "Wat er op is" hieronder), geen Undo. De eerste die hem aanspreekt start de klok van 45 s voor iedereen (`kivpraat`, de klok bovenin: `kivKlokToon`).
- Op nul (`kivVertrek`): winkel dicht, jas dicht, korte draai, weg naar rechts. De draai-clip zet vanaf frame
  `KIV.draaiStap` (7) al stappen, dus vanaf daar schuift hij mee (anders liep hij op zijn plek). Komt Duka (`kv.duka`), dan
  komt hij pas uit de achterkamer als Kivuli `KIV.dukaBij` (200) van de deur is, zodat hij hem nog net ziet vertrekken, en loopt hij
  naar zijn plek ("Who was THAT?", of "You bought WHAT from him?" als er iets gekocht is) en gaat de winkel
  gewoon verder. Komt hij niet: even stil, een windvlaag, "Duka didn't come." en de host stuurt het team de straat op.
- Zolang Kivuli er is doet E bij de toonbank niets en is Duka niet te zien (`kivDukaWeg`, `kivToonbankDicht`). Dan is er ook geen geheim: niemand komt over de toonbank en niemand wordt betrapt (`winkelGeheimOm`, `winkelGeheimStap`), tot Duka terug is (`dukaFase` `'terug'`). Eerder liep zijn onzichtbare stand door: draaide hij zich af, dan kon je erachter springen, en een betrapping daarna bevroor de wereld voorgoed, omdat `kivDukaKomt` de animatie verving waar de regie op wachtte (27-11-2026).
- De sfeer (`KIV.sfeer`, `kivSfeer`, blok "Kivuli: de sfeer"): zolang hij er is (`kivSfeerWil`) wordt de kamer donker (`kivDonkerNa`
  in `binnenNa`, een multiply met een lichtpoel rond de lantaarn, `donker` 100,92,124, in 1,7 s aan en 1,9 s uit), staat zijn
  lantaarn bij zijn voet (`kivLampPos`, `kivLampTeken` in `kivTeken`; loopt hij, dan draagt hij hem en zwaait hij) en speelt
  `music/kivuli.mp3` (naadloze lus van de Suno-track "Kivuli's Lantern", loudnorm -16 LUFS, peak -1,7 dB) boven de gewone
  muziek (`kivMuzStap`, 50 ms klok: fade in 1,8 s, fade uit 2,6 s, `bg` zakt naar 12%). De lamp gaat aan met de fakkelframes
  24 tot 17 achterstevoren, brandt met frame 1 tot 16 en dooft met 17 tot 24 (`design/fakkel/frame_NN.png`, alleen de
  vlam, crop 8,2,114,220). Rustige flikker (`kivFlikker`, drie sinussen van 1,8%, 1,2% en 0,8%), warme gloed, lichtvlekjes
  van de doorboorde lantaarn op de muur en stofjes die in de lichtcirkel oplichten. De lantaarn is dof en zacht
  (`design/kivuli/lantaarn_uit.png` en `_aan.png`, `tools/kivuli_lantaarn.py`, bron in `design/kivuli/bron/`): hij moet
  nauwelijks opvallen. Kivuli's frames zijn half getemperd met dezelfde dimstap als Duka's versies (`DIM` 0,5 in
  `tools/kivuli_knip.py`; `--temper` deed dat eenmalig op de bestaande frames, stempel `karakters/kivuli/.getemperd`).
  Elke winkel begint de sfeer uit (`kivStart`).
- Zijn lachje met de mond dicht (`sounds/kivuli/lach.mp3`, ElevenLabs Sound Effects, gekozen door Tom) speelt heel soms
  (`kivLach`, knikkerzakken): 2 op 6 bij psst, 2 op 6 bij een aankoop, 2 op 4 bij zijn vertrek.
- Wat hij zegt staat in `KIV_ZEG` (wolkjes boven zijn hoofd met `kivWolk`, en in de tekstballon van de winkel via `mpcZeg`).
- De frames: `tools/kivuli_knip.py <map met de mp4's>`, naar `karakters/kivuli/`. Testen: `node tools/kivuli_test.js
  <versie> <duka 1|2>` maakt schermafbeeldingen van een heel bezoek.
- Hij verkoopt zijn eigen spullen (zie hieronder), een per speler per bezoek.
- **Wat er op is** (Tom, 24-12-2026; eerst haalde een koop op The Raid alle andere dingen bij iedereen weg): elk ding is er een
  keer. Wat iemand koopt gaat bij iedereen van de haak (`kivweg`, `kivWegUit`), de rest blijft hangen. Iedere speler koopt een
  ding ("Kivuli sells you only one thing.", `islotKivKoop`; `kiv.had` houdt per speler bij wie al kocht), en `kivBesluit` geeft
  hem minstens zoveel verschillende dingen als er spelers zijn. De kalebas is er een voor het hele team en telt niet als je
  ding. Overal gelijk: de winkel, de tempel van The Raid en een level van een episode. Hij gaat eerder weg als niemand nog iets
  kan kopen (`kivOp`). In een episode begint ieders bezoek pas bij binnenkomst, dus wat er al weg is staat ook in `C.kivEp.kv`
  (`voorraad`, `had`); eerst hing het er voor de tweede speler gewoon nog. Test: `node tools/mptest.js --kivuli`.
- De mantel (zijn eigen scherm, `kivMantel`, blok "de mantel van Kivuli"): met E bij hem opent niet het doek van Duka maar de
  binnenkant van zijn mantel (`design/kivuli/mantel.png`, 838x646 met grote prijskaartjes: zijaanzicht, de jas hangt aan zijn schouder en zijn opgeheven arm slaat de voorflap open, petrol voering, uit een Grok-plaat; de eerdere voorkant uit `_kivuli/cloak6b.png` is vervangen omdat de spullen op de binnenflap horen te hangen). Zes haken in twee kolommen van drie
  (`KM.pos`, % van de plaat), 3 of 4 gevuld uit zijn voorraad op vaste plekken per bezoek (`kivSlots`, een schudbeurt op de
  inhoud, dus bij iedereen gelijk), het prijslabel als pil onder het ding, en onder het paneel een donkere plaquette met het gekozen ding groot links (`#kmgroot`), de naam, de uitleg en zo nodig
  waarom het niet kan (`#kmbox`, vaste hoogte, de tekst krimpt tot hij past, `--k`). Hover of klik kiest (goud gloeit), een dubbelklik (`mpcDubbelKlik`), Enter of Buy
  koopt; pijltjes en Tab lopen langs de gevulde haken. Het paneel staat aan de kant tegenover hem (`kivMantelKant`: hij links
  van 40% van het scherm dan rechts, rechts van 60% dan links, in het midden de kant waar Amir niet staat; `kiv.sx` en `kiv.ax`
  zet `kivTeken`), de tekstballon van de marktman springt naar de andere kant (`kmlinks`). Een gekocht ding is weg voor
  iedereen en zijn haak is leeg (`kivWegUit`). Bij hem geen bordjes of uitstalplek (`wkkTeken` doet niets), het oude doek, Ready,
  Undo en de berichtbalk zijn weg (CSS `#winkelui.kivm`). Knoppen: Buy, Close (alleen mijn mantel dicht, E opent hem weer) en
  Done (R): drukt het hele team Done (`kiv.klaar` per speler, bericht `kivklaar`), dan loopt hij na 1,6 s (nog terug te draaien met
  Not done) vroegtijdig weg in plaats van de 45 s af te wachten (`kivAllesKlaar` in `kivStap`). Alleen de eerste die hem aanspreekt
  zet de klok; Done telt pas als de klok loopt.

## Kivuli in een level (27-11-2026)

Gevraagd: Kivuli komt regelmatig in de winkels van de levels, altijd in een vaste winkel van dat level, met de variatie in
hoe hij er staat; daarna komt Duka soms niet. Een nieuw level met winkels krijgt hem in gemiddeld 1 van de 4 winkels.

- **Het veld**: `binnen: [{ ..., winkel: { x, seed, koopman, kivuli: true } }]`. Alleen in een Co-op episode (ook The Clay
  City, solo); readLevel neemt het mee. Survival blijft het oude: `kivBesluit` met de knikkerzak, en `C.ep` sluit hem daar uit.
- **De host beslist** bij het laden van het level (`mpEpKivStart`, na `mpEpNaStart`): `kivBesluit(true)` kiest de versie, Duka
  erna (`kivZak`, 1 op 2, of wat de lobby zegt) en de voorraad, en zet het in `C.kivEp` (met het level `i`). Hij stuurt
  `{t:'kivep', i, kv}`, en nog een keer bij `mpLaadLos`, zodat een gast die nog laadde het ook heeft.
- **Pas als je binnenkomt** (`kivEpBinnen`, vanuit `kivStap`): ieder zet Kivuli op als hij zelf de winkel in gaat, dus het
  wachten en binnenlopen begint als jij er bent. Versie 2 (binnen en leunen) komt in een episode bij ieder binnen als hij zelf
  bij de toonbank komt, zonder `kivin` (de host kan nog buiten staan). De klok en Done gaan zoals in Survival.
- **Een andere winkel** in hetzelfde level: `kivStap` doet niets als `kiv.w` een andere winkel is, en `kivDukaWeg(w)` laat Duka
  daar gewoon staan.
- **Duka komt niet**: de toonbank blijft dicht (`kivToonbankDicht`), de winkel is dan voor dat level op. Er is geen Ready en geen
  weg naar buiten zoals in Survival (`kivDukaStap` stuurt `winkelUit` alleen met `inWinkel`).
- **De banner** in een episode (`mpcWinkelBanner`): alleen "A stranger in the shop: press E to talk to him", geen Ready-teksten.
- **Waar hij staat**: in Clay City 4: The Narrow Lanes (1 van de 4 winkels van The Clay City) en in Ambush 4: Market at Dusk
  (1 van de 3 van The Smugglers' Cellar). Welke winkel hem krijgt is een keuze per level.

## De dorpeling met de zak in The Raid (04-12-2026)

`DRP`, `drp`, `drpStap`, `drpBesluit`, `drpVolgende`, `drpGevaar`, `drpDoe`, `drpVan`, `drpTeken`; levelveld `raidVolk: true`
(The Raid en Test 105); frames in `karakters/dorpeling1/raid/` uit `tools/dorpeling_raid_knip.py`; test `tools/dorpeling_raid_test.js`.

Op verzoek van Tom: zolang de poort heel is loopt er een dorpeling (de man met de jutezak, `karakters/dorpeling1/`) door het dorp.
- **De clips.** Vier Grok-clips van Tom in `karakters/dorpeling1/raid/bron/` (Grok-ID in de naam): lopen met zak (99c6a9d0),
  lopen zonder zak (eb877b02), de zak neerzetten (eab33b95) en de draai met zak (1fcad37f). Het knipscript keyt (key2 van Duka
  plus een magentaverhouding tegen de paarse schaduwvlekjes van Grok), zet alles op een doek (283x382, grondlijn 370, voeten op
  x 137, figuur 360 hoog) en haalt de dubbele beelden eruit: Grok levert de neerzet- en de draaiclip met elk beeld drie keer,
  dus per beeld een eigen tijd (`DRP.sets[..].ms`). Oppakken is neerzetten achterstevoren, op gang komen en afremmen is `loopIn`
  vooruit en achteruit. De zak op de grond is een los plaatje (`zak.png`), geknipt uit het laatste beeld van neerzetten.
- **Wandelen.** De host (en solo) kiest uit een knikkerzak (regel 16): lopen binnen `DRP.pad`, staan, de zak neer, de verte in
  kijken. Na het neerzetten loopt hij de andere kant op dan hij kijkt, zodat hij straks van de goede kant terugkomt
  (`drpOpPlek`); komt hij van de verkeerde kant, dan loopt hij eerst langs de zak. Loopsnelheid 0,4 Amir/s, gemeten aan de
  voeten in de clips, keer `nowScale`, zodat zijn voeten niet glijden.
- **Kijkplekken.** Tom: niet naar een gebouw staan kijken. In het dorp zelf staat overal een hut, de put of het wapenrek achter
  hem (nagekeken met schermafdrukken langs het hele dorp), dus de kijkplekken liggen na de tempel, tussen de baobab en het huis
  van het dorpshoofd (`DRP.kijk`), waar alleen savanne achter hem ligt.
- **Gevaar** (Tom, 06-12-2026, `drpGevaar`, `drpVlucht`, `drpVluchtStap`): staat er een levende vijand in het dorp (links
  van de wal-plaat) of op de wal (hoger dan `DRP.wal` Amir) binnen `DRP.zie` (6) Amir van hem, of is de poort kapot, dan
  schrikt hij en rent hij naar de deur van het huis van het dorpshoofd (`drpHuisDeur`, `raidPoortX`; is die kapot, de
  dichtstbijzijnde deur), het laatste `DRP.inDeur` Amir vervaagt hij en hij is binnen (`mode: 'binnen'`). Een vijand buiten
  de muur ziet hij niet. De vermomde Jasusi telt niet. Een zak die op de grond lag blijft liggen tot hij hem ophaalt.
- **Schrikken en rennen** (06-12-2026): twee Grok-clips van een startbeeld op 2400x1600 (figuur 1150 hoog), met zak (310dd6c1)
  en zonder (013e3f34; de zak eraf met image-to-image, Grok 7f822da8). Sets `schrik`/`schrikz` (de schrik tot de lus, vanaf
  beeld `ren` komt hij van zijn plek) en `ren`/`renz` (lus op de plek, 10 en 16 beelden), op een eigen doek (`DRP_REN_DOEK`,
  `c` per set: zelfde figuurhoogte 360, ankers op dezelfde rugkant als `stil`, zodat de schrik zonder sprong aansluit; Grok
  tilde de ren met zak 16 bronpixels op, het script zet hem terug op de grond). Rennen gaat 2 Amir/s (`DRP.ren`, iets trager
  dan de sprint van Amir) en de clip speelt op 0,6 van 24 fps: de voeten schuiven dan zo'n 1,4 keer, zoals bij de ren van Amir.
  Of hij in de lus echt om en om met het nabije been voor rent, is op deze clips niet zeker te meten (Grok tekent beide benen
  bijna even licht); het oog zag geen wissel.
- **De gasp** (Tom, 06-12-2026, `DRP.gasp`, `drpGasp`, `sounds/dorpeling_gasp.mp3`): bij het eerste beeld van de schrik, de gasp
  zit op 0,07 tot 0,34 s van het bestand en de schok in de clip op ~0,12 s. Ieder speelt hem zelf (de schrik komt bij de gasten
  via `drpVan` ook door `drpDoe`), op 0,75 en zachter met de afstand tot zijn eigen Amir, stil vanaf 16 Amir.
- **Naar buiten** (`drpDeuren`, `drpTrekDeur`): is het dorp `DRP.rust` (8) s rustig (de poort heel, niemand in het dorp of op de
  wal), dan komt hij in `DRP.uit` s uit een deur: die van het dorpshoofd of van een hut aan de voorkant (`DRP.deuren`: het
  midden van de deur als deel van de plaat, uit `tools/hut_achter.py`; `p.x` van een prop is het midden), uit een knikkerzak
  met elke deur twee keer. Ook de start is uit een deur komen (`DRP.start` s na het begin). Uit het huis van het dorpshoofd
  loopt hij eerst terug het dorp in (`drp.naarDorp`).
- **Netwerk.** De host zendt bij elke nieuwe handeling `{t:'drp'}` (handeling, plek, doel, zak, stand) en elke 2 s zijn plek;
  de gasten spelen het na (`drpVan`) en beslissen zelf niets.

## De waterdraagster in The Raid (06-12-2026)

`WD`, `wd`, `wdStap`, `wdDoe`, `wdVan`, `wdDeuren`, `wdVluchtDeur`, `wdUitDeur`, `wdTeken`, `wdScherf`; zelfde levelveld als de dorpeling
(`raidVolk: true`); frames in `karakters/waterdraagster/raid/` uit `tools/waterdraagster_knip.py`; test `tools/waterdraagster_test.js`.

Op verzoek van Tom: een tweede dorpeling, een vrouw met een kruik op haar heup, voorin het dorp (`WD.pad`, achter de poort).
- **De clips.** Vijf Grok-clips in `karakters/waterdraagster/raid/bron/` (Grok-ID in de naam, plus het ontwerp 373e1fc2 en de
  renpose f5ed6c7f): idle 4575cac7 (1280x720, Grok zette het 3:2-startbeeld op 16:9: het knipscript zoekt de schaal en
  verschuiving op de grootste overlap met de loop), loop fb6fd826, schrik 1ee4105b (de kruik valt en breekt), overgang b3372f18
  (start op het laatste schrikbeeld met de scherven weggeknipt, springt weg in een ren) en ren c5b4cb74. Een doek van 394x377,
  grond 368, voeten op x 175, figuur 360 hoog; `tall` 1,24 Amir (de dorpeling 1,32: zij is iets kleiner). De ren staat op de
  grondlijn en het zwaartepunt van het renstuk van de overgang. De paarse schaduw van Grok onder haar voeten gaat weg op de
  magentaverhouding van het bronbeeld (niet van de uitkomst van key2, die de rand al donker maakt).
- **Lussen** (afstandsmatrix): idle 24fps-beeld 6 tot 56 om de twee, loop 44 tot 66, ren 41 tot 57. De overgang gaat bij beeld
  66 de renlus in op lusbeeld 4 (`WD.sets.over.naar`). Sets die niet pixel voor pixel aansluiten (staan en lopen, de overgang en
  de ren) wisselen met een crossfade van `WD.xf` (0,14 s).
- **Snelheid**, gemeten aan de voet die op de grond staat: lopen 140 en rennen 1030 doek-px per s (0,48 en 3,5 Amir/s); in de
  overgang staat ze tot beeld 10 stil en zit ze op beeld 22 op rensnelheid (`WD.over`).
- **Gedrag.** Ze komt uit een deur (bij de start ook), wandelt en staat (`wdVolgende`). Gevaar is wat de dorpeling ook ziet
  (`drpGevaar(x)`: een vijand binnen `DRP.zie` Amir in het dorp of op de wal, of de poort kapot): ze schrikt (altijd naar links kijkend: de schrik komt van
  achter haar), de kruik breekt, de scherven blijven liggen (`wdScherf`, `scherven.png`), en ze rent de dichtstbijzijnde deur
  aan de dorpskant in (`wdVluchtDeur`: een hut met deur uit `level.props`, het deurmidden per plaat in `WD.deur`, of het huis
  van het dorpshoofd op `RAID.stuk.huis.poort.mid`). In de deur vervaagt ze met een stapje de diepte in (`WD.inDuur`). Is het
  `WD.terugNa` (5) s rustig (`drpGevaar(null)` leeg: geen vijand in het dorp of op de wal), dan komt ze uit een hutdeur in haar pad weer naar buiten, met een nieuwe kruik. Is de poort kapot,
  dan blijft ze binnen.
- **Laag**: ze wordt getekend direct na de dorpeling (`wdTeken` na `drpTeken`): voor de hutten, achter de personages.
- **Netwerk.** De host zendt bij elke handeling `{t:'wd'}` (handeling, plek, doel, scherven) en elke 2 s haar plek; de gasten
  spelen het na (`wdVan`).

## De markt van The Raid (gebouwd, 20-12-2026)

`RM`, `rmKaart`, `rmNu`, `rmOpen`, `rmDicht`, `rmKlem`, `rmStap`, `rmE`, `rmTeken`, `rmBanner`, `rmBordK`, `rmHutDeur`,
`kwDeurMag`, `wachtKleur`; `C.rm`, `C.rmNa`; levelvelden `binnen[].hut` en `kind.markt`

Op verzoek van Tom: op The Raid gaat het team voor de winkel niet meer met een fade naar de winkelkamer. De bandieten
trekken zich terug en het dorp Ndarakwe gaat open, zoals de Water Court op Ishmul (`mpcWinkelIn` roept `rmOpen`, `mpcWinkelUit`
roept `rmDicht`; zonder fade). De map zelf is niet veranderd (Tom: "we gaan verder niets aan de map veranderen").

- **Duka** zit in de grote koepelhut, de eerste na de poort (`RM.hutDuka`, de prop `hut_koepel_groot` op -8100). **Bibi
  Shani** heeft de hoge koepelhut (`RM.hutShani`, `hut_koepel_hoog` op -9330). Hun kamers liggen ver van de map: de
  winkels van een koepelhut (`winkelKamers('hut', ...)`, kamers met diepte), elk met `hut` (de prop). De deur buiten is het deurmidden uit `WD.deur` (`rmHutDeur`, zoals
  de waterdraagster haar deuren vindt). E bij die deur gaat naar binnen zolang de markt open is (`kwDeurMag` in
  `kamerEBij`; bij Bibi Shani alleen als zij thuis is), door de deur binnen loop je weer naar buiten (geen Ready).
  Boven elke open deur staat een naambordje ("Duka's Wares", "Bibi Shani", `rmTeken` met `mpNaamBak`), dichtbij het
  wolkje "Duka is open. Press E" (Bibi Shani heeft haar eigen wolkje, `shaniDeurTeken`).
- **Het bord** (`#wcbord`, via `wcBordToon` en `rmBordK`): wie nog buiten het dorp is ziet groot "The raiders fall back"
  met "The village opens its gate. Visit Duka and Bibi Shani inside" (poort kapot: `RM.tekst.openKapot`, zonder de poort) en een pijl naar links (`RM.tekst`). In het
  dorp, nog niet Ready en niet bij de wacht: in wit "Ready? Talk to the guard at the gate", met een pijl naar de wacht als
  hij meer dan twee Amir weg is. De banner zegt op wie je wacht als je Ready bent (`rmBanner`).
- **De grens**: wie links van `rmGrens()` (een halve Amir links van de wal, `RM.grens`) is geweest, is in het dorp (`C.rm.in`)
  en komt niet meer naar rechts tot de markt dichtgaat (`rmKlem`). Wie dood was staat op in het dorp, bij de wacht.
- **De wacht**: sinds 21-12-2026 de dorpswachter (`DWACHT`, zie "De dorpswachter van Ndarakwe"). Wat hieronder staat over
  de stadswacht met rol `rm` geldt nog voor zijn onzichtbare anker: E, het wolkje en zijn stem lopen via die stadswacht,
  maar die wordt niet meer getekend (`wachtTeken` slaat rol `rm` over). Eerder (voorlopig, Tom: "een tijdelijk figuur, mag
  een recolor van de cityguard"): een stadswacht met rol `rm`
  die `rmStap` met de markt in `level.stadswachten` zet en weer weghaalt, met een fade (`q.a`, `RM.inUit`), op
  `RM.wacht` (0,85) Amir links van de wal, naar de poort gekeerd. Verder naar links stond hij onder het springdoek bij de
  put. Komt hij bij de volgende markt terug, dan bouwt `wachtStap` de lijst opnieuw (`wachtVan` gaat weg zodra de
  lijst leeg is); vroeger bleef dan alleen zijn wolkje staan, alsof hij achter de achtermuur stond. Zijn blauwgroen (sjaal, sjerp, mantel, de wikkel om de speer) is rood (`q.kleur`, `RM.kleur` 8 graden): `wachtKleur`
  bakt per beeld een keer een omgekleurd doek (WeakMap), geen filter per beeld. E zoals `wcE` (`rmE`): vragen, nog een E
  is Ready, Ready is E weer Not ready; hij groet in het Bambara en zegt `nietklaar` als het team nog niet klaar is (niet
  `welkom` en `watching`: die noemen Ishmul). Ready kan alleen bij hem (`mpcKlaarDruk(vanGuard)`, het winkelscherm heeft
  geen Ready-knop, de sierdeur in de winkel is geen Ready).
- **De poort open tijdens en na de markt** (Tom, 21 en 22-12-2026; `raidPoortLos`, `q.los`, `q._los`): gaat de markt open en is de
  poort nog niet kapot (ook beschadigd), dan loop je er onderdoor het dorp in, en na de markt weer uit, in plaats van over de wal; de planken en de voorkant zijn
  doorzichtig. `rmOpen` zet hem bij ieder zelf open, want de bandieten zijn dan weg; de eerste `mpcSpawn` van de host doet hem dicht (`rlos`, en het vierde
  getal van `raidNetUit` in `cs` voor wie dat miste). Zijn levens veranderen niet. Wie dan tussen de planken staat schuift naar
  de dichtstbijzijnde kant. Tijdens de markt zegt het bord dat de poort open is en ziet wie nog buiten is een crème pijl onder de poort door naar binnen
  (wie binnen is kan er nog steeds niet uit, `rmKlem`). Na de markt zegt de banner "The gate is open", en wijst de pijl wie nog in
  het dorp is naar buiten (`RAID_LOS`, `raidPoortPijl`). De laatste `RAID_LOS.bijna` (3) s waarschuwt de host (`raidPoortBijna`, `rlosb`):
  de pijl knippert sneller en de planken worden langzaam dicht; het dichtgaan zelf is een houten klap met stof. De pijl bij de
  springdoek staat uit tijdens de markt en zolang de poort open is. Alleen rond de markt, niet tussen gewone rondes. Sandbox: **Gate open/close**.
- **De lagen**: het bord (`#wcbord`), de klok van Kivuli en `#pvphud` staan achter een open venster (de inventory, het amulet,
  Kovu, de keuzemenu's): de regel met `body:has(...)` bij `#kivklok` in de stijl.
- **Dicht**: is iedereen Ready, dan zendt de host `winkelUit` (`mpcWinkelKlaar`, geen aftellen in de winkel). `rmDicht`
  zet wie nog in een kamer is (ook de achterkamer van het geheim) met een fade voor de deur van zijn hut, en de host zet
  `C.rmNa`: `mpcVolgendeRonde` neemt dan `RM.aftel` (10) s pauze in plaats van de pauze uit de regels (Tom: "een timer gaat
  af, 10 seconden"). Kivuli bij de tempel blijft zoals hij was: komt hij in die pauze, dan duurt hij 20 s langer.
- **Bibi Shani** (`shaniKaart` geeft `raid`): elk bezoek is ze er, eerst in haar hut of in het dorp (knikkerzak
  `SHANI.zak.rm`), daarna wisselt ze om de `RM.shaniWissel` (22 tot 38) s (`shaniRmWissel`, bij de host): uit haar hut pas
  als er niemand in haar kamer staat, niet midden in een gesprek. In het dorp wandelt ze binnen `RM.shaniPad` (`shaniDorpPad`), of `JER.rm.shani` zolang Jeradi er is.
- **Het dorp leeft**: het kind met de vlinder rent tijdens de markt door het dorp (`kind: { pad, x, markt: true }` in
  `MP_RAID_LEVEL`; `kindStap` laat hem met een fade komen en gaan, want hij heeft geen gevaar-gedrag), en de dorpeling met de
  zak en de waterdraagster komen naar buiten, ook als de poort kapot is (`drpGevaar` geeft tijdens de markt `null`). Meer
  wandelende dorpelingen zijn er nog niet: daar zijn geen clips voor.
- **Sync**: de host beslist (Ready, dicht, Bibi Shani); `C.rm` zet ieder zelf bij `winkel` en `winkelUit`, en de plek van de
  wacht rekent ieder op zijn eigen scherm (een wereld-x is een schermpixel).

**Testen:** `node tools/mptest.js --markt --spelers 2` (met `--shots map`: het bord, de wacht, de bordjes boven de hutten,
de deur van Duka, de kamer van Bibi Shani en Ready); `--shani --kaart raid` loopt dezelfde proef. De vaste proef
(`--proef --kaart raid`) gaat nu via de markt.

## Meer patrouilles bij de wacht van The Raid (gebouwd, 21-12-2026)

`PATROUILLE`, `patBeschermt`, `patZichtbaar`, `patMaxRondes`, `patPrijs`, `patNiet`, `patHuur`, `patHostHuur`, `patTerug`,
`patGezet`, `patKeus`, `patKeusOpen`, `patKeusDicht`, `patKeusStap`, `patKeusToets`, `rmKlaar`, `patSb`; `C.patVan`, `C.patTot`;
berichten `patHuur`, `pat`, `patTerug`; `#patkeus`

Op verzoek van Tom: de wacht van de markt (rol `rm`) is in te huren tegen de spionnen.

- **Het menu** (`#patkeus`, `patKeusOpen`): E bij de wacht opent het in plaats van de vraag "Ready for the next round? (E)".
  Het hoofdmenu heeft **Ready** (of **Not ready**) en **Ask for more patrols**; E in het menu is Ready (`rmKlaar`), dus twee
  keer E is nog steeds Ready. 2 (of een klik) toont de rondes met hun prijs en de uitleg (`PATROUILLE.tekst.uitleg`), met je
  goud eronder; Escape terug of dicht, weglopen sluit het (`patKeusStap`). Het menu wordt bijgewerkt als je goud of de stand
  verandert (een teamgenoot huurt ze, Give 5 gold).
- **Hoe lang**: 1 tot `PATROUILLE.max` (3) rondes, nooit voorbij de volgende markt (`patMaxRondes`: hooguit Shop between
  rounds). Is het al ingehuurd, dan staat er "Hired until round n" en kun je niet nog eens (`patNiet`). Spies Off: geen huur.
- **De prijs** (`patPrijs`): 30, 55 of 75 bij Spies Sometimes en 1 spion per aanslag; keer 1,5 bij Often en keer 2 bij Every
  round (`PATROUILLE.druk`), en per extra spion per aanslag nog eens keer 1,5 (`perSpion`); afgerond op 5. Every round met 3
  spionnen: 3 rondes 340. Co-op solo keer 0,6 (`solo`: 20, 35, 45), want daar heb je hem harder nodig en heb je maar een beurs.
  Waarom zo duur: bij de standaard heeft ieder bij de eerste markt rond 26 goud en bij de tweede rond 68; het is een keuze
  tegen bijvoorbeeld een extra leven (60). Met vier spelers rekent de prijs met de extra spion en de stand vaker
  (`RAID_JAS.vier`): standaard dan 70, 125 en 170 in plaats van 30, 55 en 75. Staat de lobby al op Every round met 3 spionnen,
  dan verandert er niets. De analyse (21-12-2026): bij de standaard spaart hij hooguit zo'n 1 poortleven per
  3 rondes, bij Every round met 3 spionnen de hele poort; wat het team vooral koopt is dat niemand terug hoeft te rennen.
- **Betalen**: uit je eigen beurs (`patHuur`, het goud meteen eraf, `tlogKoop('patrouille' + n)`); de host zet `C.patVan`
  (de ronde van de markt) en `C.patTot` (de laatste bewaakte ronde) en zendt `pat` (`patHostHuur`). Kochten twee spelers
  tegelijk, dan krijgt de tweede zijn goud terug (`patTerug`). Iedereen ziet "X hired more patrols until round n" (wie het menu open heeft klein, `flashHint`, want de grote melding viel erover; het menu zelf zegt dan "Hired until round n"), de wacht
  zegt tegen wie betaalde "My spears are yours until round n.". Bij terugkomen na een refresh gaat de stand mee in `herin`
  (`pat`).
- **De wacht in de bewaakte rondes**: sinds 21-12-2026 patrouilleert de dorpswachter door het dorp (poort heel) of bij het
  huis van het dorpshoofd (poort kapot), en kunnen bandieten hem doodslaan; zie "De dorpswachter van Ndarakwe".
  `patZichtbaar` wordt niet meer gebruikt. Eerder stond de stadswacht na de markt op zijn post tot de poort viel.
- **De spionnen** (`patBeschermt`, alleen bij de host): een bewaakte ronde is een ronde na de markt van de huur, tot en met
  `C.patTot`. `jasToeslaan` laat de poort en het huis dan met rust: een spion kiest eerst zoals altijd (de kalebas 1 op 3, de
  kooi uit zijn zak), anders de kooi (zolang de poort staat, een spion) of de kalebas (een spion), en anders slaat hij niet
  toe en blijft hij vermomd. Slaat niemand toe, dan geen alarm maar **The patrols kept the spies away**. `jasRaidDoel` geeft
  bij een bewaakte ronde in plaats van de poort of de deur de vlucht (`s.klaar`): na de kooi, als de kalebas al weg is, en
  bij de spionnen die zich laten zien als de poort kapot is.

**Testen:** `node tools/mptest.js --patrouille --spelers 2` (met `--shots map`: het menu, de rondes, ingehuurd); de sandbox
heeft onder Jasusi (spy) de knop **Patrols** (`patSb`): een Saboteur of Spy cage rent dan weg in plaats van te saboteren.

**Nog open:** niets meer voor de wacht zelf: de dorpswachter vervangt de tijdelijke stadswacht (zie hieronder).

## De dorpswachter van Ndarakwe (gebouwd, 21-12-2026)

`DWACHT`, `dw`, `dwStap`, `dwTeken`, `dwDoel`, `dwStand`, `dwRaak`, `dwSterf`, `dwOntvang`, `dwGebied`, `dwHutDeur`,
`dwIngehuurd`, `dwBandietBij`; doel `'D'` in `mpcDoel`, `mpcGastStand`, `mpcWisselUit` en `hurtPlayer`; berichten `dw` en
`dwDood`; `karakters/dorpswachter/`, `tools/dorpswachter_key.py`, `tools/dorpswachter_knip.py`

Op verzoek van Tom: een eigen wacht voor het dorp, minder luxe dan de stadswacht van Ishmul (ontwerp F: ouder, licht grijzend,
iets voorover, leren wambuis met koperen noppen, korte rode cape, rode sjerp, hoorn aan de heup). Hij houdt voorlopig Amirs
speer vast (`design/speer.png`, in de clips was het een groene stok).

- **De clips** (Grok, `karakters/dorpswachter/bron/`, de IDs voluit in de bestandsnamen en in `notities/licentielog.md`):
  `adem` (72, lus), `loop` (24, lopen op de plek, lus), `kijk` (66: staan, om zich heen kijken; uit de clip waarin hij stopt,
  beelden 32 tot 97, die sluiten aan op beeld 0 van de loop) en `dood` (73). `tools/dorpswachter_key.py` haalt het magenta en
  de groene stok weg (met zijn donkere rand), `tools/dorpswachter_knip.py` tekent de speer langs de lijn van de stok, achter de
  figuur, en zet alles op een doek per set. De grondlijn is gemeten aan zijn voeten in het eerste staande beeld van elke clip
  (de camera staat stil), niet aan de onderkant van de figuur of de speer (Tom: anders ligt de dode wacht in de lucht als de
  speer lager valt). Bij het sterven glijdt de stok in de clip door de grond: daar draait de speer om zijn voet op de grond
  en valt plat neer. `DWACHT.pas` (12,25 doekpixels per beeld) is gemeten aan de staande voet.
- **De markt**: hij staat op de plek van de oude wacht (`C.rm.wx`) in zijn adem, naar de poort gekeerd. E, het menu, Ready en
  het inhuren zijn ongewijzigd (`rmE`, `PATROUILLE`); zijn stem blijft die van de stadswacht (ElevenLabs).
- **Niet ingehuurd**: na de markt loopt hij naar de dichtstbijzijnde hut (niet die van Bibi Shani, `dwHutDeur`) en vervaagt bij
  de deur (Tom: niet bij de poort blijven staan, dan sluipen de spionnen langs hem).
- **Ingehuurd** (`dwIngehuurd`, dezelfde rondes als de oude `patZichtbaar`, maar ook met de poort kapot): poort heel, dan loopt
  hij heen en weer tussen een halve Amir binnen de wal en 0,6 van de weg naar het huis van het dorpshoofd (`DWACHT.pat`);
  poort kapot, dan bij de deur van het huis (1,2 Amir aan de huiskant, 2,6 aan de dorpskant). Bij elk doel trekt hij uit een
  knikkerzak (`kijkZak`, 1 op 3) of hij stopt en rondkijkt.
- **Bandieten** (`DWACHT.vijand`: bandiet en chaser, schildman, zweepman, Reinier; geen dieren, schutters of spionnen): staat er
  een binnen `schrik` (2,4) Amir aan de dorpskant, dan draait hij half weg (beelden 18 tot 30 van `kijk`, heen en weer) en wacht;
  niemand binnen 3,2 Amir voor 1,5 s, dan loopt hij verder. In `mpcDoel` kiest een bandiet hem (doel `'D'`) als hij binnen
  `zicht` (2,2) Amir staat en dichter dan elke levende Amir (met de marge `MPC.wissel`); de bandiet denkt dan met de stand van
  de wachter (`dwStand`) zoals bij de poort (`'P'`). Een klap (`hurtPlayer` met `'D'`) en hij sterft (`dwRaak`).
- **Dood**: de doodclip met de doodskreet van de bandieten (`sounds/banditdeath.mp3`) en de melding "The guard of Ndarakwe has
  fallen. The spies are back". Hij is klaar (Tom): `C.patTot` gaat naar de vorige ronde, dus `patBeschermt` is meteen uit en
  de rest van de betaalde rondes is weg. Hij blijft 6 s liggen en vervaagt; op de volgende markt staat hij er weer en kun je
  hem weer inhuren.
- **Sync**: de host beslist en stuurt elke 0,25 s `dw` (x, stand, kant, alfa, het beeld van de kijkclip) en bij zijn dood
  `dwDood` (met `C.patTot`). Een gast schuift zijn x zacht na en speelt de clips zelf af.

**Testen:** `node tools/mptest.js --markt --spelers 2` (op zijn post, naar de hut na de markt, terug op de tweede markt) en
`--patrouille --spelers 2` (patrouille, gebied bij het huis, een bandiet kiest hem, half weg, de klap, niet meer bewaakt).

## Kivuli bij de tempel van The Raid (02-12-2026)

Gevraagd: op The Raid komt Kivuli niet meer in de winkel maar staat hij soms tijdens een ronde achter bij de tempel, met
dezelfde kans als in de winkel, hooguit een minuut; het team koopt samen een ding en/of de kalebas (sinds 24-12-2026 iedere speler een ding). Blok "Kivuli bij de tempel
van The Raid", `KIV.tempel`, `kivTempelKaart`, `kivTempelRonde`, `kivTempelStart`, `kivTempelStap`, `kivTempelE`, `kivTempelTeken`.

- **Waar**: `kivTempelKaart()` (Co-op Survival en Co-op solo, geen episode, geen Duel, een level met `tempels` en `raid`).
  `kivBesluit` geeft daar in de winkel `null`; `kivBesluit(false, true)` is de trek voor de tempel (zelfde `kivVaak`,
  maar een eigen knikkerzak `C.kivZakTempel` van 2 op 14, een op de zeven rondes (22-12-2026, was 2 op 10); of elke ronde, of
  alleen de eerste).
- **Wanneer** (04-12-2026, was aan het begin van een ronde: solo was er tijdens een ronde nooit tijd voor hem): de host trekt
  aan het begin van de pauze tussen twee rondes (`kivTempelRonde`, in `mpcVolgendeRonde`, ook na de winkel), alleen als hij er
  nog niet staat, en stuurt `{t:'kivtempel', kv}`. Komt hij, dan duurt die pauze `KIV.tempel.pauzeExtra` (20) s langer
  (`C.kivPauze`, de banner telt het mee) en blijft hij precies tot de ronde begint (`kv.tijd`, in plaats van de 50 s). Is
  hij eerder weg (alles op, iedereen Done), dan vervalt de extra tijd en begint de ronde na `KIV.tempel.pauzeNa` (3) s.
  Altijd de rust van versie 3 (kap op, muntje), nooit Duka erna.
- **Plek**: op het bovenvlak van het plateau, voor de linkerkant van het heiligdom (`KIV.tempel.px` 580 in px van het
  plateau, `kiv.h` de hoogte van het bovenvlak), getekend na de tempel, de hutten, het dorpsdecor en de wal (naast `kivTeken`, vlak voor de personages), want hij wandelt door
  het dorp; eerst stond hij in `drawClimb` en liep hij achter de hutten langs (03-12-2026). Hij komt in 0,9 s uit het donker
  (`kiv.inT`). Bij zijn verschijnen een banner "A mysterious visitor is in town..." (`KIV.tempel.melding`, `pvpBanner`, ieder zelf
  in `kivTempelStart`), op verzoek (03-12-2026, eerst was er geen melding): het team hoort dat hij er is, niet waar.
- **De wandeling** (03-12-2026, op verzoek: niet stilstaan): na de kap op loopt hij van het plateau door het dorp, heen en
  weer tussen `KIV.tempel.pad` (r -7300, l -12250; solo zolang de poort heel is `KIV.tempel.poortPad`, r -7300, l -8900: in het
  dorp vlak achter de poort, en daar verschijnt hij ook, `kivTempelBijPoort`, `kivTempelPad`; is de poort kapot, dan weer het hele dorp), over de treden van de tempel (`terrainH`, de hoogte volgt zacht), aan
  elk eind `KIV.tempel.rust` s stil (`kivTempelWandel`, fase `wandel`, de loop-clip, gespiegeld naar rechts). Staat er iemand
  levend bij hem (`kivTempelIemandBij`, binnen `KIV.bij`, ik of een teamgenoot), dan blijft hij staan en kijkt hem aan; E
  (ook al lopend) is `kivPraat` en opent de mantel. Iedereen weg en de jas dicht, dan na `KIV.tempel.stil` s verder.
  Ieder rekent het zelf; de host stuurt elke `KIV.tempel.sync` s `{t:'kivpos', x, d}` en een gast schuift bij
  (`kivTempelPos`). Bij de klok om vertrekt hij van waar hij is (`x0` = zijn x).
- **De 50 seconden** (was een minuut; in de pauze nu de pauze zelf, zie Wanneer): de klok loopt vanaf zijn verschijnen (`KIV.tempel.tijd` 50; `kivKlokStart` zet hem bij de tempel niet
  opnieuw), niet vanaf het eerste praten. Done van het hele team of alles op stuurt hem eerder weg. Weg: jas dicht, draai,
  en in `KIV.tempel.weg` (200) wereld loopt hij het donker in; dan `kivStart(null)`.
- **Geen klok in beeld** (Tom, 03-12-2026): bij de tempel loopt de klok wel, maar `kivKlokToon` toont hem niet (`kiv.tempel`).
  Kivuli kom je op The Raid toevallig tegen; een aftellende klok bovenin zou verraden dat hij er is.
- **E**: `kivTempelE` in de E-keten (bovenop het plateau, binnen `KIV.bij`), dan `kivPraat` zoals in de winkel. `wkkKan` laat
  de mantel ook buiten de winkelkamer toe. Het spel loopt door; vijanden kunnen je raken terwijl de mantel open is.
- **Kopen** gaat als in de winkel (24-12-2026): iedere speler een ding, en een kalebas voor het hele team (`kivWegUit`).
- **Lamp en muziek**: `kivSfeerWil` is bij de tempel waar als Amir binnen `KIV.tempel.muzBij` (4) Amir van hem staat; geen
  donkere kamer. Zijn muziek speelt bij de tempel alleen als je zijn mantel open hebt (`kiv.mijnUI`, in `kivMuzStap`), niet
  midden in een ronde zodra je langs hem loopt (03-12-2026).
- **Vijanden in de buurt** (03-12-2026, op verzoek): komt er een levende vijand binnen `KIV.tempel.vijandBij` (6) Amir van
  hem, dan gaat zijn mantel dicht en trekt hij zich in `wegT` s terug in het donker (`kivTempelSchuil`, `kiv.verstopt`,
  `kiv.schuilA`); E doet dan niets en zijn klok loopt door. Is er `terug` (3) s niemand binnen `vrij` (8) Amir, dan komt hij op
  dezelfde plek weer op. Is de tijd om terwijl hij weg is, dan blijft hij weg. Ieder rekent het zelf uit de vijanden die hij ziet.
- **Zijn naam**: boven zijn hoofd het bordje `Kivuli` (`KIV.naam`, `kivNaamTeken`, het bakje van de spelernamen `mpNaamBak`),
  in de winkel en bij de tempel; zijn praatwolk staat erboven. Naar de winkel of een nieuw level (`tempelReset`) zet hem uit.
- Testen: `node tools/kivuli_tempel_test.js [map]`.

## Verkopen in de winkel van Co-op (27-11-2026)

`MPC_VERKOOP` (0,4), `mpcVerkoopHeb`, `mpcVerkoopNiet`, `mpcVerkoop`, `mpcVerkoopKnop`, `mpcAfgeef`, `#wkkverkoop`, `#wkinfoverkoop`.

- **Wat**: de spullen die je kocht en nog hebt (Gris-gris, de stokken, de speersoorten, Silver Pride en de veren), plus de
  kalebassen en het gif in je tas; geen vaardigheden en geen Extra life (zie "Nooit te verkopen" hieronder). Niet: Give 5 gold.
- **Bij wie (Tom, 21-12-2026)**: Duka, Kivuli, Bibi Shani en Jeradi kopen allemaal hetzelfde, voor dezelfde prijs, en sinds 31-12-2026 ook
  met dezelfde knop (zie "Vanuit je tas"). Buy back is bij Duka `#wkkundo`, bij de anderen `#kmterug` (of Backspace).
  Shani zegt daarom ook "[E] Trade" als je haar alleen iets kunt verkopen (`shaniHandel`).
- **Amuletten**: 1 goud (`WARD.verkoop`), alleen uit de tas (`q.ward`, zie `notities/amulet.md`).
- **De spullen van Kivuli (07-12-2026)**, op verzoek: wat je bij Kivuli kocht of uit de baaskist van Reinier haalde, verkoop je
  gewoon terug (`mpcVerkoopHeb` telt `islotVakken`, `mpcAfgeef` haalt er een weg met `islotEenWeg`, het aangebroken ding eerst). De prijs is
  40% van zijn prijs bij Kivuli, ook voor een ding uit de kist, en een aangebroken ding levert naar de charges die er nog in zitten
  (`islotEenRest`). Undo koopt het terug met die charges (`lading` in `mpcLaatste`, `mpcWinkelKoop(q, null, vast, lading)`), ook als
  je bij Kivuli al iets kocht (`islotKivKoop` geldt niet voor terugkopen). Veteran's Axe en Kovu staan niet in de winkel en zijn
  dus niet te verkopen.
- **De prijs**: 40% van wat je betaalde, naar beneden afgerond, minstens 1 (`mpcBetaald`: bij trappen de prijs van de hoogste,
  in Co-op solo `prijsSolo`). Kopen en verkopen geeft dus nooit winst.
- **Wanneer niet** (`mpcVerkoopNiet`): een upgrade die erop bouwt eerst (Hardwood na Lion Claw, Gold King en
  Ardhi's Grip), een speer alleen een gewone op je rug, en nooit een vaardigheid of Extra life.
- **Weghalen** gaat met `mpcAfgeef`, dezelfde takken als Undo (Undo roept het nu ook aan); `gewoon` pakt een gewone speer van de rug.
- **Buy back**: na een verkoop is `mpcLaatste` `{q, prijs, verkocht: true}`, en Undo koopt het terug voor die prijs
  (`mpcWinkelKoop(q, null, vast)`; een kalebas gaat dan terug in je tas, `tas` in `mpcLaatste`). Undo werkt nu ook in de winkel van
  een episode (`mpcUndoKan` keek alleen naar `inWinkel`).
- **Vanuit je tas (Tom, 31-12-2026)**: elke verkoper heeft de knop Sell (`#wkkverkoop` bij Duka, `#kmverkoop` onder de mantel, de riem en het
  kistje; **S** doet hetzelfde). Een nieuwe verkoper die een van die twee schermen gebruikt, heeft hem vanzelf. `invVkOpen` opent je eigen
  tas in de verkoopstand (`invVk`, klasse `vk` op `#invui`): `invVkToon` loopt na `invUIToonTas` over de vakjes, wat in `mpcVerkoopLijst` staat
  licht op met `+prijs` (`vkgoed`), de rest is grijs (`vkgrijs`). Wat niet in de tas zit (speren, stokken, een hart, een fakkel) staat in het vak
  ernaast (`#invvk`), op de plek van het draagscherm. Klik kiest, Sell, Enter of een dubbelklik verkoopt (`invVkVerkoop`), Escape, S of Close
  gaat terug naar de winkel. Gaat de winkel dicht, dan sluit de tas mee. Dit vervangt de rij onder de mantel (`#kmdraag`), de verkoopstand
  van Duka op zijn rek en de icoontjes in You carry. In het oude paneel staan nog `#wkinfoverkoop` per ding en een knop Sell onder You carry.
- **Nooit te verkopen** (`MPC_VERKOOP_NOOIT`, `mpcVerkoopbaar`): vaardigheden (Full Circle, more damage, all around, Ground slam, Shoulder slam met zijn drie upgrades,
  het speerslot, de tassen (`TASSEN`), Ardhi's Roots en Bloom), Extra life en Give 5 gold. Ze staan niet in de lijst, krijgen geen
  verkoopknop, en houden een ouder niet tegen (Ardhi's Reach mag weg terwijl Roots blijft; die doet dan niets tot je weer een Reach koopt).
- **Logging**: `tlogKoop(k, prijs, false, true)` schrijft `sell:k:prijs`. Je goud is van jezelf, er gaat niets over het netwerk.

## De spullen van Kivuli en de itemslots (25-11-2026)

Kivuli verkoopt acht eigen spullen (vijf gewone en drie grote) (`MPC_WINKEL` met `kivuli: true`, alleen te zien bij hem: `wkkZichtbaar`), naast de
kalebas. `kivBesluit` kiest er 2 of 3 (met meer spelers minstens een per speler). Ieder koopt er hooguit een per bezoek (`islotKivKoop`, "Kivuli sells you only one
thing."). Een gekocht ding gaat in je tas (`islotTas`, in de inventory onder I); daar zet je het zelf in itemvakje **1**, **2**
of **3** (Tom, 21-12-2026: eerst waren het R en T; `ISLOT_TOETS`, `islotZet`, `islotKoppel`: de toets, slepen of Put in quick slot,
zie `notities/tassen.md`). Die toets gebruikt het (`islotToets`), herstarten is **Shift+O** (overal: ook dood, na het eind en in
het Duel), en het oefendoel van de sandbox staat op **Y**. De actiebalk heeft drie vakken erbij (`islot0`, `islot1`, `islot2`)
met het plaatje en het aantal; een vak staat er alleen als je er een ding op gezet hebt (`islotStaat`). Is het laatste op, dan
blijft het vak grijs met 0 staan (het onthoudt de soort) tot je er weer een hebt.

| ding | prijs | wat |
| --- | --- | --- |
| Sack o' Bones | 25 | 2 charges (`ISLOT.lading`). Een witte stofwolk van 8 s (1,725 Amir breed, 1,65 hoog, 18 plukken per s en 24 in de plof; op verzoek van 06-12-2026 dichter, 07-12-2026 8 s), hij verblindt niemand; wie erin staat (ook een teamgenoot) wordt door geen projectiel geraakt: bout, dolk, gif en vogel vliegen erdoor (`islotInWolk`) |
| Sack o' Fangs | 30 | de zak valt op de looplijn, twee zwarte slangen met gouden banden komen eruit (de tweede iets later, de andere kant op), elk met een ring en bolletjes in de kleur van de eigenaar (`islotSlangKleur`, de naamkleur uit `MP_NAAM.kleur`). Ze glippen langs de vijand en bijten van achteren (liefst elk een andere vijand), 2 beten of 12 s per slang, en iets kleiner getekend (`maat` 0,88; op verzoek van 06-12-2026, was 6 beten op ware grootte). Vijanden jagen er niet op, maar een slag die een slang raakt kost hem een leven: hij heeft er 2 (`ISLOT.fangs.leven`), de eerste klap kleurt hem even rood. Een kooiman doodt een beet in een keer, kooi of niet: de slang kruipt om de kooi heen (`islotBeetNu`, in `hitKooiman` zoals de sluipaanval; op verzoek van 20-12-2026). Het raakmoment per soort staat in `ISLOT_SLANG_RAAK` (dezelfde vensters als de treffer op Amir); een vijand die van achteren gebeten wordt draait zich vaak om en slaat. De host beslist en meldt het met `isls`. Op verzoek (30-11-2026) van een slang met 5 beten naar dit: gemiddeld 2 tot 3 kills, als Amir meevecht |
| Jar o' Fire Ants | 25 | een muur van mieren, 5 s, een Amir breed, voor je; vijanden komen er niet door en wie erin staat deinst terug, projectielen vliegen eroverheen |
| Larger Sack o' Bones | 50 | de wolk van Sack o' Bones, met 5 charges; het plaatje is de rechtse zak uit het Grok-vel (`sack_o_bones_xl.png`) |
| Larger Sack o' Fangs | 75 | drie slangen met elk 3 beten, op de oude maat (`ISLOT.fangsXL`, de slang draagt zijn `nb`, `maat` en `zakK` mee) |
| Larger Jar o' Fire Ants | 42 | de mierenmuur, met 2 charges |

De grote spullen (XL, 06-12-2026) zijn het gewone ding met het effect van `ISLOT.basis` (`islotStart` kijkt naar `soort`).
Charges: `islotTas` telt de charges, `ISLOT.lading` zegt hoeveel er bij een koop (of een buit, of de sandbox) bij komen
(`islotLading`), en de tas toont een vak per gekocht ding dat nog iets heeft (`islotVakken`, `islotLijst`), zodat een zak met
5 charges een vak inneemt. Weggooien of verkopen haalt het aangebroken ding eerst weg (`invDingWeg`). Waar ze vandaan komen: de gewone voorraad van Kivuli
heeft ze niet (de pool in `kivBesluit` laat `ISLOT.basis` weg); bij een bezoek heeft hij er 2 op 6 een bij (een dubbele zak,
`KIV.groot`, welke uit de zak `grootSoort`). De kist van Reinier (en later van andere elites) geeft 1 op 4 een groot ding in
plaats van het gewone (`BUIT.groot`, de zakken `groot` en `itemGroot`, per run zoals de rest van de buit). Een groot ding staat 25% groter op de plank van de winkelkamer, aan de mantel van Kivuli en (de zak van Fangs) op de grond
(`ISLOT.groot`). De XL-plaatjes zijn de rechtse uit drie Grok-vellen van de opdrachtgever
(`items/kivuli/bron/*_vel.jpg`), uitgeknipt en licht omgekleurd met `tools/kivuli_xl_knip.py` (Fangs dieper wijnrood, het jute
van Bones koeler en de rook blauwer groen, de kruik van Ants roder); de schone uitsnede staat in `bron/*_schoon.png`.
| Oil of Mirrors | 35 | 5 s onzichtbaar voor vijanden (jij en je team zien je op 40% met een glasrand); ze vallen niet aan maar rennen zoekend rond; aanvallen maakt je zichtbaar |
| Ketemba Clay | 30 | 8 s klei onder je voeten: niet springen, 15% trager, dubbele schade (bovenop de bonus van je wapen); plakstappen, een hardere klap en kleiklonten van je voeten |

Hoe het werkt (zoek op `ISLOT`):
- `islotStart(m, zelf)` start een effect, bij iedereen: de gebruiker stuurt `{t:'isl', k, x, h, f}` (in `MP_DOOR`). De
  host denkt voor de wolk, de slang en de mieren (`islotStap`), net als voor de vijanden; treffers gaan via `islotRaak`.
- Mirrors: `mpcDoel` slaat een onzichtbare speler over. Tijdens de update van de vijanden zoekt elke vijand een eigen
  zoekpunt binnen 5 Amir van de plek waar je verdween (`islotMirZoek`, nieuw als hij er is of na 1,5 tot 3,2 s), en
  `islotMirOm` draait de update in twee groepen (wie naar links zoekt, wie naar rechts) met het doel telkens een stuk
  voor de groep uit (`ISLOT.mirrors.voor`, per soort `voorK`: 3,5 Amir, 6 voor schildbandiet, zweepman, schorpioen en
  fosforslang, 8 voor de hyena, 30 voor de kruisboog), zodat niemand binnen zijn aanval komt. Zo rennen ze zoekend
  rond en slaan ze niet; een vijand die door je heen loopt merkt niets. `camSwap` gaat daarbij op null, want
  `playerX` leest die voor `world`. Aanvallen maakt je zichtbaar (`islotMirEind`, `{t:'islm'}`). Op verzoek van de
  opdrachtgever: eerst zochten ze op de plek waar je verdween en sloegen ze daar in het niets.
- Clay: `islotDubbelNu` zet `critNu` voor de speer en vermenigvuldigt `straalSchadeK` voor de stokken; een gast stuurt
  `x2` mee in zijn treffer (`mh`). De stappen: `sounds/kivuli/klei_stap1.mp3` en `klei_stap2.mp3` (ElevenLabs, gekozen
  door Tom, even hard als de gewone stappen), de klap `sounds/brutus_raak.mp3`.
- **Iedereen ziet de effecten** (27-11-2026, op verzoek). De wolk, de slang, de mieren en Mirrors kwamen al bij iedereen
  aan (`isl` in `MP_DOOR`); de mieren waren alleen donkerbruin en lazen als een bloedvlek, zeker in de avond en de nacht.
  Nu: een donkere rand, een vuurrood lijf, een glimpje en een rode gloed op de grond die met de muur meegroeit. Ketemba
  Clay was alleen bij de gebruiker te zien; nu houdt elke ander per speler een klok bij (`islotKleiAnder`) en laat
  `islotKleiAnderStap` om de 0,42 Amir die de teamgenoot loopt een klontje en een zachtere smak bij zijn voeten vallen.
  Proef: `node tools/mptest.js --islotzien` (de gast gebruikt alle vijf, de host en de tweede gast moeten elk effect hebben).
- Bazen zitten niet in de vijandlijsten, dus de mieren en Mirrors werken niet op een baas.
- Beelden: `items/kivuli/*.png` (Grok, gekozen door Tom); de slang `enemies/slang_kivuli/` uit `tools/slang_kivuli.py`.
- Sandbox: de rij **Kivuli items** stopt er een in je tas. Testen: `node tools/islot_test.js [map]`.

## Een slag die blijft staan (02-12-2026)

Een gast met de stokken bleef op Ishmul twee keer midden in slag 2 staan, allebei de keren na een treffer op de
knockslang (de blauwe): op beide schermen in dezelfde pose, hij hoorde alles, zijn beeld liep niet verder en vijanden
deden hem niets. In de tester-log stond hij nog op ronde 1 terwijl de host op ronde 3 zat, zonder veld `fout` (de lus
crashte dus niet). Een bevroren slagframe betekent dat zijn speltijd (`dt`) op 0 stond of zijn lus niet liep; welke
bron dat was is niet gevonden. Nagebootst met de knockslang (spugen, slag, stapslag en slag 2, in en buiten een ronde)
lukte het niet, en de bekende freezes vangt `mpcVriesWacht` al op.

Daarom een tweede vangnet, `mpcSlagWacht` (in `pvpStap`, alleen Co-op): staat een slag, steek, zwaai of worp langer dan
`MPC.slagMax` (3 s) echte tijd op hetzelfde frame (niet in de pauze), dan:

- gaat er meteen een regel `vast` naar de tester-Sheet met de stand van dat moment in `extra.vast` (`mpcSlagStand`: de
  aanval en het frame, `dt` van dat beeld (`lusDtNu`), hitstop, pauze, laadpoort, de freezes, `amirVast`, invuln, of het
  tabblad zichtbaar is), en komt dezelfde stand in het veld `vast` van de volgende regel (en `effect.slagVast`);
- gaan alle freezes eraf (`mpcOntdooi`, en de slowmotion van de kop en de dubbele speer), wordt de slag afgebroken en
  gaat zijn invuln terug naar hooguit 0,5.

Later bleek uit dezelfde log dat de speeltijd van de gast gewoon doorliep (`levelTijd` 280 s van 306 s): zijn spel stond
niet stil. Wat dan past is dat zijn eigen Amir niet meer getekend werd (een fout bij het tekenen vlak voor hem, of een
beeld zonder bron): `pvpVang` laat dan het vorige beeld staan, dus de anderen zien hem in zijn laatste pose, en hij ziet
zichzelf niet. Daarom kijkt `mpcSlagWacht` ook naar het beeld: gaat er in het spel `MPC.slagMax` seconden geen beeld met
bron naar de anderen (`pvp.mijnT`), dan een regel `vast` met `wat: 'beeld'`, met erbij hoe lang geleden Amir getekend
werd (`getekend`), of dat met bron was (`bron`), het laatste beeld (`beeld`) en de laatste fout van de lus (`fout`,
`foutN`). Dit meldt alleen, het zet niets los.

Nagebootst zonder resultaat: de knockslang die spuugt terwijl de gast slaat, het gif midden in slag 2 (de terugstoot
duwt hem zo'n 1000 px weg, ook buiten de rechterrand van Ishmul), vanaf elke plek op Ishmul naar beide kanten, en met
de uitrusting van de tester (Lion Claw, Slam, Show Stopper).

Komt er een regel `vast` binnen, dan zegt die welke bron het was; dan kan de echte oorzaak eruit. Proef:
`node tools/mptest.js --slagvast --spelers 2 --stokken gast`.


## De lobby van Co-op Survival in blokken (03-12-2026)

Gevraagd: het scherm met alle regels was voor iedereen te vol. Nu (`mpCoopBlokken`, vanuit `mpLobbyToon`):

- **Difficulty** (`MP_PRESETS`): Easy, Normal en Hard zetten in een klik de rondes (`start`, `erbij`, `pauze`, `kalebas`) en
  de vijanden. Normal is precies `mpStandaard`, zodat er voor wie niets kiest niets verandert. Easy: alleen de makkelijke
  versies, 15 s tussen de rondes, kalebassen 50%. Hard: twee vijanden in ronde 1 en twee erbij per ronde, 8 s, 20%, de
  moeilijke versies en Reinier aan. Die getallen heb ik zelf gekozen; bijstellen in `MP_PRESETS`. Staat alles precies op
  een preset, dan licht die op (`mpPresetNu`), anders **Custom**.
- **Vier blokken** (`MP_BLOKKEN`): Rounds, Shop, Enemies en Time of day, elk een kopje met een samenvatting op een regel.
  De host klapt er een open, een tegelijk (`mpBlokOpen`, alleen op dit apparaat); dichte blokken bouwen hun inhoud niet.
  Een gast ziet alleen de kopjes en de samenvattingen, geen grijze bediening.
- **De vijanden als portretjes** (`mpVijRaster`, `mpVijSamenvat`, `MP_VIJ_ICOON`): een klik wisselt Off, Easy, Hard en Both
  (zonder varianten: Off en On), de tooltip zegt wat Easy en Hard zijn. In de samenvatting een portretje per vijand die aan
  staat, met een rode gloed als de moeilijke versie meedoet. De portretjes bakt `tools/vijand_iconen.py` uit de sprites
  (`design/vijanden/<k>.png`, `k` zoals in `MP_SOORTEN`); een nieuwe soort in `MP_SOORTEN` krijgt een regel in `BRON`.
- Het blok is `min(600px, 100%)` breed, zodat de samenvattingen afkappen in plaats van het paneel op te rekken. Nagemeten
  op 1280x720 met vier spelers en Enemies open: Start en Leave the lobby blijven in beeld.

Het Duel en de Co-op episode zijn ongewijzigd.

## De designer in Co-op Survival (DSV)

Alleen voor de designer (`body.designer`, klasse `alleenDesigner`): in het pauzemenu van Co-op Survival en City Survival
(niet in een Co-op episode) twee knoppen, sinds 26-12-2026 in het vak Designer. **Immortal (only you)** zet `pzOnst` aan, dezelfde schakelaar als Immortal onder
Settings, Designer, Speed and size; ieder beslist zijn eigen `hurtPlayer`, dus het blijft op dit apparaat. **Gate and chief's house** (alleen op
The Raid) laat de poort en de deur van het huis niets meer kosten: de klap telt in `raidPoortRaak` (de rust van de poort loopt),
maar er gaat geen leven af en er komt geen banner. Dat beslist de host; is de designer gast, dan stuurt hij het stil naar de
host (`dzo`, niet in `MP_DOOR`, per speler in `DSV.net`, opnieuw bij elke `mpCoopStart`). Testers en andere spelers zien geen
knop en geen melding. Stond een van de twee dit potje aan (`DSV.ooit`), dan stuurt de log van de designer geen `team` mee, zodat
het potje niet in de highscores komt; een tester in hetzelfde team logt zijn eigen regel wel gewoon.

**Beginnen met een bijzonder wapen (29-12-2026).** Alleen in Survival solo ziet de designer in de lobby, blok Shop, het vinkje
"Start with Kovu (sticks) or Golden Opportunity (spear) (designer)" (`pvp.inst.coop.beginWapen`). Met de stokken begint hij met Kovu,
met de speer met Golden Opportunity, ook na opnieuw starten; de fakkel krijgt niets. `mpStart` zet het uit als hij geen designer is, niet solo speelt
of een episode kiest, `mpcBeginWapen` geeft het wapen voor het level laadt. Zo'n potje telt niet voor de highscores (`DSV.ooit`).
Test: `node tools/beginwapen_test.js`. Ernaast staat een vinkje voor de Iron Ring en 30 health (`beginRing`, `notities/levens-tienden.md`),
en een voor de Ring of Ravens (`beginRaaf`, `mpcBeginRaaf`, `notities/ring-of-ravens.md`). Beide ringen samen kan: twee vakken.

**Reset en End the game (26-12-2026).** In het pauzemenu staat voor de designer een knop **Designer**, die Settings opent in de map Co-op (`#pzds`,
`dsvSpelersToon`) met de twee knoppen hierboven, een regel per speler (naam, alive of down, **Reset**) en **End the game for everyone**
(twee keer klikken binnen `DSV_RESET.zeker` s). Ook in een Co-op episode, en ook als de designer gast is.

- **Reset** (`dsvReset`, `dsvOpstaan`): de speler staat met een korte fade (`dsvZet`) naast de designer, op dezelfde vloer en in dezelfde
  kamer (`dsvNaast`), met volle levens en `DSV_RESET.onkw` s onkwetsbaar. Goud, spullen, upgrades, tribe en outfit blijven; een speer of
  stokken die ergens lagen zijn weer in zijn hand. `dsvLos` haalt alles weg wat hem vasthield: een beweging, een greep, een stilstaande
  wereld, een open scherm, een hangende fade. Komt er een nieuwe beweging die Amir vastzet (`amirVast`), zet hem er daar ook bij.
  Reset je jezelf, dan kom je bij een levende teamgenoot uit, en anders op een vaste plek van waar je bent (`dsvThuis`).
- **De berichten**: een gast-designer vraagt het de host (`dsr`, `dseind`). De host luistert alleen naar wie zich met `dzo` als designer
  meldde (`dsvIs`) en zegt het de speler zelf (`dsz`), die alleen van slot 0 luistert. De rol zelf komt van het apparaat van de speler,
  net als bij `dzo`: een drempel, geen beveiliging.
- **Give spear back** (`#pzdsspeer`, `dsvSpeer`, sinds 27-12-2026): je kwijtgeraakte speren terug in de hand en op de rug, zoals in de winkel (`mpcSperenTerug`), met de
  gekochte soorten. Alleen bij jezelf, zonder verplaatsen of helen. Test: `node tools/speer_terug_test.js`.
- Een potje met een Reset of Give spear back telt niet voor de highscores (`DSV.ooit`).
- Testen: `node tools/mptest.js --dsreset --spelers 2`.

## De toeschouwer (KIJKER, 30-12-2026)

De designer kan in Co-op meekijken zonder personage: het vinkje **Spectator: only watch, no character** (`.mpkijkvink`, `alleenDesigner`)
staat bij Host en Join en in de lobby. Als gast en als host, in Survival en in een Co-op episode, niet in een Duel. Het vinkje geldt tot
de pagina ververst (`kijkVink`).

- **Hij is geen speler.** Hij staat in `pvp.kijkers` en niet in `pvp.spelers`. Alles wat over `pvp.spelers` loopt (doelen van vijanden, Ready,
  revive, buit, het eind van een level, game over) slaat hem zo vanzelf over. Nieuwe code die iedereen moet bereiken (laden, berichten)
  gaat langs `pvp.peers`; nieuwe code die spelers telt langs `pvp.spelers`.
- **Bij hemzelf** staat Amir op `dead` zonder lijf (`kijkerIk`, `amirWeg`), en `kijkerStap` zet `world` en `ph` elk beeld op de speler naar wie
  hij kijkt (`kijkerNaar`). De camera is die van een dode speler (`mpCoopCam`): links en rechts wisselt. `body.kijker` verbergt levens, tas,
  wapens en de besturingstip.
- **Plek**: naast de 4 spelers kunnen er `KIJKER.max` gasten meekijken, op een slot vanaf `PVP.max`. Een toeschouwer mag ook midden in een
  potje binnenkomen: dan gaat hij de weg van Rejoin (`mpHerinStuur`). Gaat hij weg (**Stop watching**), dan speelt de rest door.
- **De host als toeschouwer** rekent gewoon de vijanden. Zijn er geen spelers meer, dan staat `mpcHostStap` stil tot er weer iemand is.
- De knoppen van het vak Designer werken voor hem ook. Zijn potje komt niet in de highscores; de spelers loggen hun eigen potje.
- Testen: `node tools/test.js kijker` (of los `node tools/mptest.js --kijker gast|host --cb`, met `--epkaart c0` voor een episode).

## Play with designer (MEE, 30-12-2026)

`MEE`, `meeDeel`, `meeStroom`, `meeErbij`, `meeDeelStap`, `meeToon`, `meeKijkIn`, `meeKijkUit`, `#btnMee`, `#meeik`, `#meekijk`

De designer kijkt live mee met een speler die **alleen** speelt: de lessen, The Back Streets, alles. (De toeschouwer hierboven is voor Co-op.)

- **De speler** drukt onder Single Player op **Play with designer**, zegt ja tegen het delen van dit tabblad en krijgt een code van 4 letters.
  Linksonder staat een lampje met de code, en rood "The designer is watching" zolang er iemand kijkt, met Stop.
- **De designer** typt de code bij Multiplayer, **Join**. Hij ziet en hoort het spel over het hele scherm, met de naam, het level en de beelden per s van de speler.
  Alleen wie op zijn apparaat designer is komt erin. Hij mag midden in een level komen, weggaan en met dezelfde code terugkomen.
- **Alleen beeld en geluid.** Er is geen lobby en geen gedeeld spel, dus voortgang, beloningen, Play Points en de log zijn die van gewoon alleen spelen.
- **Los van `pvp`.** The Back Streets alleen maakt zelf een `pvp`, dus de lijn staat in `MEE.deel` (speler) en `MEE.kijk` (designer). Bij Join denkt `pvpJoin`
  dat het een potje is; het eerste bericht `mee` zet de verbinding over (`meeKijkIn`, vooraan in `pvpOntvang`).
- **Het beeld** gaat over een eigen WebRTC-lijn, hooguit 720 hoog en 30 beelden per s. Speelt het spel van de speler `MEE.zuinig.na` seconden onder 40
  beelden per s, dan wordt het beeld lichter (`MEE.zuinig`). Is het te druk, dan gaan er beelden af en blijft het scherp (`maintain-resolution`): de tekst moet leesbaar zijn.
- **Chrome en Edge** delen het hele tabblad (`getDisplayMedia`), dus ook menu's, panelen en geluid. Safari en Firefox kunnen dat niet: dan gaat alleen het
  speeldoek mee, zonder menu's, levens en geluid.
- **Geen relais.** Komen de netwerken niet bij elkaar (ook niet via de gratis TURN in `PVP_ICE`), dan is er geen beeld. Ververst de speler, dan moet hij opnieuw op de knop.
- **Testen:** `node tools/test.js mee` (of los `node tools/mee_test.js`, met `--doek` alleen het speeldoek). PeerJS is daarin nagemaakt, het beeld is echt.

## Jeradi in Co-op (24-12-2026)

Verkoopt het gif op Ishmul, The Heist, The Raid en The Dye Yard, tussen de rondes. De host beslist (`jerHostStap`, `jerBaasStap`) en
stuurt `{t:'jer'}`. De gast maakt een nieuwe Jasusi pas aan als hij zijn `set` kent (`mpcStandLees`): na het leegmaken van zijn lijsten
kwam er soms een half bericht over de dadelverkoper binnen, met een fout bij het tekenen. Alles over hem: `notities/gerard1.md`.

## De Mystery Mission in Co-op (28-12-2026)

De host plant de ronde waarin Joyembe komt (`C.mis`, `misPlan`, `misRonde`) en beslist van wie de laatste klap was (`misJoyDood`). Berichten: `misNeem` (gast opent), `misN`
(er is een missie: de anderen helpen), `misUit` (hoe het afliep), `misHaal` (beloning gehaald). Alles: `notities/joyembe.md`.

## Bibi Shani in Co-op (19-12-2026)

De kruidenvrouw staat op Ishmul (ook The Caravan, The Heist en de karavaanrondes: alles met de Water Court, `wcKaart`)
alleen als de Water Court open is (nooit in het deel waar gevochten wordt): per bezoek in haar huis (gevel 3, het losse
huis vooraan), lopend over het hof, bij de poortwacht of bij Duka; op The Dye
Yard en The Raid een op de drie winkelbezoeken bij Duka, nooit samen met Kivuli. De host beslist (`shaniHostStap`) en
stuurt `{t:'shani'}`. Alles over haar: `notities/shani.md`.

## Een plek waar geen vijand komt: de rand en de kooien (27-12-2026)

Twee oorzaken waardoor vijanden in Kofara iemand met rust lieten (notitie van Tom):

- **De rand van een level staat per scherm ergens anders.** Rotsen en huizen schalen mee met de hoogte van het venster, dus `endWall()` en `cliffAt().wall`
  ook: links in Kofara -2436 op 560 hoog, -2851 op 702 en -3604 op 960. De host rekent de vijanden met zijn eigen rand, dus een gast met een groter
  venster stond erbuiten. `MPC_RAND`: tijdens het bijwerken van de vijanden (`mpcRandAan`) rekt `mpcRandUit` de rand op tot de verste plek waar een gast
  stond (`mpcRandMeet`, bewaard in `C.rand` tot het level of de schermmaat verandert). De host zelf loopt niet verder dan eerst.
- **Een dierenkooi telt als een andere vloer** (`dkVloerBij` in `vloerBij`, in de Verfhof sinds 26-12-2026). Daardoor sloeg niemand naar wie erop stond en
  gingen ze naar een teamgenoot. `opKooi`: de bandiet, de schildbandiet en de zweepman (`MPC_KOOI_BIJ`) vallen in Co-op vanaf de straat aan, met het echte
  bereik van hun wapen. Ze klimmen er niet op (regel 7). Dieren reiken er niet bij en kiezen nog steeds liever een teamgenoot op straat.

Test: `node tools/kofara_rand_test.js` (ruim een minuut, met een nagebootste gast).

## Het einde van een ronde: de laatste drie (MPC_REST)

Zijn er hooguit drie vijanden over en ziet niemand ze 8 seconden lang, dan lopen ze vanzelf naar jullie toe (`mpcRest*`, `o.mpKom`), elke soort. De ronde eindigt pas als
iedereen dood is, dus een slang die Amir kwijt was hield de winkel tegen. De host beslist. Proef: `node tools/ronde_eind_test.js --deel rest`.

**Het beeld van een teamgenoot dat nog laadt** (`pvpHaal`, `pvpStand`, `PVP_MAAT`): zijn laatste beeld blijft staan tot het nieuwe er is, en de flex wordt vooraf geladen.
Anders knipperde hij de eerste keer. Proef: `--deel flex`.
