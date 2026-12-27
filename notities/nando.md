# N'ondo (codenaam Nando), elite van de bandieten

De man met de rode jas die messen uit zijn jas trekt. Een elite, ongeveer zo zwaar als Reinier, geen baas (regel 12). In Test Lab,
Elite tests, N'ondo: **N'ondo: Test 1** (`NANDO_1`, je bestuurt hem zelf, zonder tegenstander) en **N'ondo: Test 2** (`NANDO_2`, Amir vecht
tegen hem). Ook in de sandbox (knop N'ondo). In Co-op zit hij nog niet.

## Hem zelf besturen (NAN, N'ondo: Test 1)

Op verzoek van Tom (27-12-2026), om de animaties te voelen. Zelfde opzet als Andre in Test 112: Amir staat onzichtbaar op zijn plek, de
camera volgt, en `nanToets` vangt alle toetsen af. `level.nando: true` zet het aan. Test: `node tools/nando_test.js [map]`.

| toets | wat |
| --- | --- |
| A, D (Shift erbij) | lopen (rennen) |
| W | springen, sturen met A en D |
| S | salto achteruit, met "Too slow." |
| spatie | de reeks: kruishaal, steek en door, wervel |
| 1, 2, 3, 4 | kruishaal, wervel (nog een keer 2 tijdens het draaien: dubbel), lage steek en door, sprong in de wervel |
| 5, 6 | klein mes gooien ("Catch."), het grote zwaard gooien en een nieuw trekken |
| 7 | geraakt |
| 8, 9 | dood op zijn knieen, dood leunend op zijn zwaard: hij wacht in de praatlus, nog een keer en hij valt, nog een keer en hij staat op |
| P, punt, [ en ], H | pauze, een beeld verder, langzamer en sneller, label |

Een toets tijdens een slag wordt onthouden en volgt erop. "Bleed quiet." klinkt na 1 op 4 slagen (knikkerzak), de aankondiging aan het begin.

**De bestanden.** `enemies/nando/beeld/<beeld>.webp`: 446 beelden, lijf en zwaard samen, strak bijgesneden, uit de originele Grok-clips
(`bron/grok/`, hele ID in de naam). De letter is de clip, het getal het clipbeeld. `nando.json`: per beeld de plek, per animatie
`[beeld, ms, dx, dy, reis]`; `reis` is hoe ver de slag hem vooruit brengt (min is naar voren). Schaal 1,44 px per eenheid, 280 eenheden is
zijn lengte (1,3 Amir). Wat er op welk beeld klinkt staat in `NAN.tik`. Slag, stap en worp zijn bestaande geluiden; zijn stem is van hem.

**De stem** (ElevenLabs, "N'ondo", Congolees accent, `sounds/nando/`): Two blades. One grave. / Catch. / Too slow. / Bleed quiet., een
pijnkreun en een laatste adem. Van elk de eerste versie, van de laatste adem de tweede.

## Het gevecht (NDO, N'ondo: Test 2)

Gebouwd op 27-12-2026 volgens `notities/nando-gevecht.md` (daar staan de wensen van Tom, de tabellen met raakbeelden en de redenen). Hij is een
variant in `reinieren` (`s.nando`), zoals Reina: `makeNando`, `updateNando`, `hitNando`, `ndoTeken`. Alle getallen staan in `NDO`.

- **Een klok, twee gebruikers.** `nanZet`, `nanReis`, `nanTik`, `nanWerp`, `nanVolgende`, `nanKlok`, `nanVliegStap` en `nanBeeldTeken` krijgen `s` mee: `nanS`
  (Test 1) of de vijand (`s.nando`). Van de vijand is `s.x` altijd zijn lijf, ook midden in een slag (`ndoSchuif` telt de reis er elk beeld
  bij op, tot aan een rots of rand), zodat vuur, geest, Kovu en de grondklap hem raken waar je hem ziet.
- **Slaan** (`ndoDenk`, `ndoPlan`, `ndoSlaat`): haal1 (stap weg), haal4 (spring), haal2 (buk) uit een zak, met een waarschuwing (`s.tell`: hij zakt in, een
  glans over het blad). Raak is het lijnstuk van het blad (`ndoBlad`, `ndoSlagRaak`), te zien met de hitboxen aan. De wervel heeft een ondergrens
  (`wervelOnder`, bukken) en de steek een bovengrens (`steekBoven`, springen).
- **Gooien** (boven 3 Amir, of als een rots hem tegenhoudt): klein mes, groot zwaard, of doorrennen. Na het grote zwaard is hij open (`s.leeg`) tot
  beeld 21 van `trek`.
- **Reageren:** `ndoSpeer` (3 van 5), `ndoSlam` (2 van 3, bij `gkStart`), `ndoVuur` (2 van 3, in `vsKoolZet`). Alleen als `ndoLeest`.
- **Tweede helft** (7 levens): dubbele wervel, kortere pauzes, en de lichtworp (`s.licht`, soort `licht` in `NAN.worp`), een gouden zwaard door iedereen heen.
- **Dood:** `dood1` of `dood2`, `NDO.zet.dood` s pauze in de praatlus (plek voor de dialoog of finisher), vallen, liggen, vervagen. In Test 2
  speelt dat het level uit (`level.eindElite`). Geen drop.
- **Het paneel** N'ondo: tune (`level.nandoTune`, `NDO.schuif`): levens, rensnelheid, waarschuwing, pauze, speren (van 5), grondklap (van 3), vuur (van 3), tijd
  tussen reacties, begin tweede helft, lichtworp aan of uit, pauze voor hij valt. Bewaard in de browser.
- **Test:** `node tools/nando_gevecht_test.js [map] [--deel=...]`.

## Zijn zwaard, en de speer die ervan komt

Tom, 27-12-2026: een elite vecht met een specialer blad, en van dat blad wordt een speerpunt gemaakt voor een nieuwe speer van Mkuki.
Alle drie de ontwerpen blijven bewaard; **we beginnen met A**.

| ontwerp | wat | Grok |
| --- | --- | --- |
| **A, blad met koper (nu)** | breed blad, koperen groef, twee haken aan de voet | 9ddfc822-cf2e-466f-aec0-b558e1c34610 |
| B, kromme kling | zwart staal, rode driehoekjes, twee happen eruit | 16766469-5ea8-4f10-937b-811b40fd46e1 |
| C, vlamzwaard | golvend blad met een open gleuf | 1752af96-451a-4a11-98d0-442a8ff4c3e7 |

- `enemies/nando/bron/blad/proef_<ontwerp>_zwaard.png` en `_speer.png`: los en doorzichtig, punt naar rechts bij het zwaard.
  **Proef**, geknipt uit schermbeelden. Voor het spel opnieuw knippen uit de originele Grok-bestanden (`nando_grok_origineel.zip`).
- De schacht van de speer is in code opgerekt (kaal stuk hout); Grok tekent hem te kort. Bij B is het speerblad korter dan het zwaard.
- Maat in de tool: het zwaard is 148 px lang op een N'ondo in een beeld van 640 breed (zijn oude mes was 90). De greep ligt in zijn vuist op
  0,80 (A), 0,835 (B) en 0,825 (C) van de lengte, gemeten vanaf de punt.
- De speer is **Golden Opportunity** (Tom, 27-12-2026; zie `notities/speer.md`): hij werkt al in Co-op en Test 114, en wordt de drop van
  N'ondo (gebouwd, zie onderaan). Hij staat ook nog in de winkel (100 goud).

### Van Brother's Blade naar Golden Opportunity, bij Duka (nog te bouwen)

Tom, 27-12-2026. Het zwaard heet **Brother's Blade**. N'ondo laat het **heel** vallen, en Duka breekt het en maakt er de speer van: dezelfde
soort scene als Veteran's Axe naar Kovu (`DKOVU`, `notities/stad.md`). Duka doet dit voorlopig, tot er een smid is.

- **Wat Duka zegt, klaar om te gebruiken en nog nergens aan gekoppeld:** `sounds/duka/brothersblade.mp3` (8,6 s, even hard als zijn andere
  regels), "Ah, Brother's Blade... de real smith is not here yet. So for now... Duka will break it for you." Zinnen voor de ondertitels, op de
  pauzes gemeten: 0,0 "Ah, Brother's Blade...", 2,6 "De real smith is not here yet.", 5,2 "So for now...", 6,6 "Duka will break it for you."
  Het breken hoort dus na 8,6 s.
- Het origineel `sounds/duka/bron/brothersblade_bron.mp3` begint met een nieuwe versie van zijn groet ("Ahh... come to see Duka, eh?").
- **Let op:** dit is een nieuw ontworpen stem. De oude stem "Duka" is van voor de betaling en staat niet meer in het account, dus hij klinkt
  anders dan zijn regels die nu in het spel zitten. Tom koos versie 1 "om eventueel te gebruiken"; hij staat in ElevenLabs als "Duka".
- Nog te maken: de beelden van het zwaard dat breekt en van het blad op de schacht.

## N'ondo in Co-op en Survival (gebouwd, 27-12-2026)

Het voorbeeld is steeds Reinier (`notities/multiplayer.md`, "Reinier in Survival"). Hij komt in Survival solo en Co-op op Kofara, the Broken
Tower, Ishmul en The Raid; **niet** in The Heist (de konvooien zijn vooraf gemeten) en The Arena (vaste levels), en niet in de episodes.

- **De lobby:** `MP_SOORTEN` met `uit: true`, dus standaard uit zoals Reinier (keuze van Claude). Staat hij aan, dan is er het vinkje "Golden
  Opportunity drops for sure (once per game)" (`speerZeker`, `buitSpeerKans`, `C.speerGegeven`). Beide elites staan in `MPC_ELITES`.
- **De trekking** (`mpcElites`, `mpcReiKnikker(k)`): precies de waarde van Reinier (Tom): in ronde 6 altijd, daarna 2 op 6 uit zijn eigen zak,
  hij neemt 5 gewone spawns in, 150 punten en 15 goud (`MPC.nando`). Staan ze allebei aan, dan komt er hooguit een elite per ronde en
  leven er nooit twee: wie moest wachten komt de volgende ronde (`C.eliteWacht`). Dat is een keuze van Claude; `MPC.elitesSamen` op `true` laat ze samen.
- **De kist** (`buitRol('nando')`, `k.loot.nando`): N'ondo's Chest, met dezelfde inhoud als die van Reinier maar zonder bijl en briefje, en soms
  Golden Opportunity (`BUIT.speer`, 2 op 10, alleen als iemand met de speer meespeelt die hem nog niet heeft). Het team rolt erom (LROL, `w.speer`).
  Zijn al je speerplekken al van een speciale speer, dan ligt hij aan je voeten (`buitSpeerGeef`). Kan niemand hem (meer) dragen, dan houdt
  hij de winkel niet tegen (`buitLeeg`). Een gast meldt met `tasHeb` (`go`) of hij hem heeft. In Test 2 valt er niets.
- **Voorlopig valt de speer zelf.** Het heel gelaten zwaard en de scene bij Duka (hierboven) zijn er nog niet; is die er, dan wordt `x.s === 'speer'` het
  zwaard en geeft Duka de speer. De speer staat ook nog in de winkel (100 goud).

### Hoe het over de lijn gaat

- **De host denkt**, met de stand van zijn doel in de globalen (`mpcWissel`). Velden met een `_` en die in `NDO_THUIS` blijven bij hem. Lees je een
  speler die niet het doel is (een worp, een grondklap, vuur), geef dan zijn plek mee: `ndoLeest(s, px)`, `ndoMijnX()`.
- **Zijn beeld is een klok:** `s.kl` (`ndoKl`: animatie, beeld, tijd, slagnummer, tempo, anker, schaal). De gast laat hem daartussen zelf lopen
  (`ndoGastBeeld`), met de geluiden en de worpen op hetzelfde beeld. Een geluid zonder beeld gaat via `ndoRoep` (`s.roep`). Ver weg klinkt hij zachter (`ndoHoor`).
- **Ieder beslist zelf of hij geraakt wordt** (`ndoCoopStap`): het zwaard en de worpen tegen je eigen Amir, zodat rollen, bukken en blokken klopt met
  wat je ziet. Raakt een mes iemand, dan valt het bij iedereen (`ndoV`). De poort en de wachter van The Raid gaan in het ritme van de anderen (`raidPoortStap`, `dwKlapStap`), en daar gooit hij niet.
- **Hij leest ook de gasten:** hun speer (`ndoJ`), hun grondklap (`ndoG`) en hun vuur (`vk`). Ontwijkt hij, dan hoort die gast dat met `ndoO`, zodat zijn
  speer of golf er ook bij hem langs gaat (`ndoGemist`).
- **Het beeld staat nooit stil** door een treffer op hem, en de schok is alleen voor wie raakte.
- **Hij komt binnen rennend** (`s.nader`) tot hij je ziet. Sta je meer dan `NDO.niveau` Amir hoger of lager, dan slaat en gooit hij niet: hij wacht eronder.

Testen: `node tools/mptest.js --nando --spelers 2 --kaart ishmul --soorten nando,slang` (met `--deel vecht`, `slaat`, `raak`, `ontwijk` of `kist` een stuk;
met `--stokken gast` de grondklap van een gast en de kist met maar een speerspeler).

**Nog aan Tom:** standaard aan of uit, mogen N'ondo en Reinier in dezelfde ronde, en gaat de speer uit de winkel nu hij valt?
