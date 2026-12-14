# Baba Ndre, de oude veteraan (ontwerp, nog niet gebouwd)

Een baas in wording (regel 12: Tom gaf op 14-12-2026 toestemming voor deze ontwerpnotitie, nog niet voor de bouw).
Codenaam voorstel: `NDRE`. Nog geen code, geen sprites. Zodra er code is: een rij in `notities/index.md`.

## Wie hij is

Baba Ndre ("vader Ndre") is een stokoude veteraan van de stadswacht en het leger van Ishmul. Groot, breed, grijze baard,
blauwe cape, een stekelige knots en een houten schild met een golvend motief. Hij vecht als iemand die alles al gezien
heeft: rustig, zwaar, en hij geeft niet op. Referentie: het conceptbeeld dat Tom op 14-12-2026 in de chat liet zien.

## Waar

In de arena, op de manier van Nyundo op het plein (hek valt dicht, een balk onderaan). De arena van Co-op (`ARN`,
Stad 19) is de eerste kandidaat, zodat hetzelfde gevecht solo en met meer spelers kan.

## Vast (besloten door Tom)

- **Het schild gaat zichtbaar kapot in 4 standen**: heel, een hap eruit, twee happen, weg. Zoals de schildbandiet
  (`SCHB_STAAT`, notities/schildbandiet.md): lijf en schild als aparte lagen, zodat een kleiner schild alleen
  schildplaatjes kost en geen nieuwe animaties.
- **Het schildslaan**: op vaste drempels van zijn leven slaat hij 2x hard op zijn schild, schreeuwt en groeit een stuk.
  Dat slaan beweegt en is dus zijn open moment (regel 19).

## Voorstel (nog niet besloten)

- **Drempels**: 75, 50 en 25% leven. Elke keer zo'n 15% groter, met evenredig meer bereik van de knots (de raakbox groeit
  mee met het plaatje, anders voelt een treffer oneerlijk), iets kortere tells en iets meer tempo.
- **Het schild na het slaan**: een hap terug, maar brozer. Eerst 2 treffers per hap, na de eerste groei 1.
- **De mindfuck (idee van Tom)**: is het schild weg en denk je dat je er bent, dan een korte tussenscene waarin hij een
  nieuw schild pakt (van de muur van de arena, of een gesneuvelde wachter gooit het hem toe). Hooguit een keer per gevecht.
- **De schokgolf**: de tweede klap op het schild stuurt een golf over de vloer, zodat bovenop hem blijven staan niet
  gratis is. Springen ontwijkt hem. Anders van vorm dan de golven van Nyundo (die rollen door de vloer); hier een ring
  stof en een dreun.
- **Laatste fase** (schild weg, na de 25%-groei of na het tweede schild): wild, sneller, geen dekking meer.

### Aanvallen (ideeen, Tom kiest)

Bewust anders dan Nyundo, die al een knots heeft en springt: Baba Ndre is de verdediger.

1. **Dekken**: van voren ketst alles af op het schild (een treffer kost wel een hap). Je moet zijn aanval uitlokken.
2. **Schildduw**: twee passen naar voren met het schild vooruit, duwt Amir weg zonder leven te kosten. Zet je klem tegen
   de wand.
3. **Knotsslag van boven**: lange tell (hij heft de knots hoog), zware klap, daarna het raam om te straffen.
4. **Draaislag**: de knots in een halve cirkel achter zich, tegen wie achter hem staat (vooral voor Co-op, zie onder).
5. **Op adem komen**: na een reeks aanvallen leunt de oude man even op zijn knie of zijn schild en hijgt. Een groot raam,
   en een moment met karakter. Hij beweegt (regel 19).

De keuze van de aanval gaat met een knikkerzak (regel 16).

### Met 1, 2 of 3 spelers

Co-op gaat nu tot drie spelers (notities/multiplayer.md); vier vraagt eerst een uitbreiding van de netcode.

| | 1 speler | 2 spelers | 3 spelers |
| --- | --- | --- | --- |
| leven | basis | x1,7 | x2,4 |
| treffers per hap schild | 2, later 1 | 3, later 2 | 4, later 2 |
| doelwit | Amir | wie hem het laatst raakte, af en toe wisselen (knikkerzak) | idem, maar hij draait sneller |
| achter hem | zelden, hij draait mee | de tweede speler kan in zijn rug: daar is geen schild | idem, plus de draaislag vaker |
| schokgolf | een | raakt iedereen | raakt iedereen, groter bereik |

Het verschil zit vooral in de rug: solo staat het schild altijd tussen jou en hem, met meer spelers kan er een flankeren.
Treffers in de rug kosten leven maar geen schild, en de draaislag straft wie daar te lang blijft staan.

## Nog te doen voor de bouw

- Tom kiest de aanvallen en of het nieuwe schild erin komt.
- Sprites via Grok (skill grok-imagine-prompts): idle, lopen, dekken, schildduw, knotsslag, draaislag, op adem komen,
  het schildslaan met schreeuw, de dood. Het schild als eigen laag in 4 standen.
- Stem en schreeuw via ElevenLabs (skill elevenlabs-stemmen).
