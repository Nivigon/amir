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
  N'ondo. De drop is nog niet gebouwd: N'ondo zit nog niet in Co-op. Tot dan staat de speer in de winkel (100 goud).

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

## N'ondo in Co-op: wat Tom al besloot (nog te bouwen)

Tom, 27-12-2026. Bouw dit als N'ondo als vijand in Co-op komt; het voorbeeld is steeds Reinier (`notities/multiplayer.md`, "Reinier in Survival").

- **Aan en uit te zetten** in de lobby, zoals Reinier (`MP_SOORTEN`). Of hij standaard uit staat zoals Reinier: nog aan Tom.
- **Een vinkje dat zijn speer zeker valt, een keer per potje**, zoals "Veteran's Axe drops for sure (once per game)" bij Reinier
  (`bijlZeker`, `buitBijlKans`, `bijlGegeven`): Golden Opportunity, alleen als er iemand met de speer meespeelt. Zonder vinkje een knikkerzak.
- **In het begin dezelfde waarde als Reinier** bij het trekken van een ronde. Bij Reinier is dat nu: vanaf ronde 6, daarna 2 op 6 uit de
  knikkerzak, hij neemt de plek van 5 gewone spawns in (`MPC.reinier`), 150 punten (`MPC.punten`) en 15 goud (`MPC.killGoud`). Kijk bij het
  bouwen wat er dan staat. Later af te stellen.
- **Nog te vragen aan Tom:** mogen N'ondo en Reinier in dezelfde ronde komen, en gaat de speer uit de winkel zodra hij dropt?
