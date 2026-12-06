# Overdracht: Reina (Rubywarden) en de Robijnspeer (06-12-2026)

Uit een lange ontwerpchat (03 tot 06-12-2026). Het volledige gevechtsontwerp staat in `notities/rubywarden.md` (op deze
branch, `claude/festive-johnson-5jg9nx`). Ondertussen is op main de art gekomen: `notities/reina.md` (de frames in
`enemies/reina/`) en `design/speer/robijn/README.md` (de Robijnspeer). Lees die twee eerst; dit document legt ze naast
het ontwerp.

## Namen

- **Reina** = de Rubywarden (codenaam), elite-vijand, geen baas (regel 12). Een vrouw uit de bandietenclan met twee
  schilden met elk een robijn, een op elke onderarm. Haar borst is de zwakke plek.
- **Robijnspeer** = wat in de ontwerpchat **Damu, the Last Breath** heette: een speer voor Mkuki die sterker wordt
  naarmate je minder levens hebt. Alleen voor de speer, geen wapen voor de stokspeler.

## De Robijnspeer (Damu)

- Effect bij weinig leven, in treden naar het deel van je levens dat over is: boven 50% een gewone speer; vanaf 50%
  ontwaakt hij; vanaf 25% actief (een geraakte vijand bloedt); vanaf 10% en altijd op je laatste leven full on.
- Hoe lager, hoe meer schade of hoe groter de kans op een zware treffer (nog te kiezen). Kansen met een knikkerzak per
  trede (regel 16).
- **Geen levens terug**: dat doet Ardhi al. Ardhi houdt je op de been, de Robijnspeer laat je harder terugslaan.
- De gloed (op de kleine robijn) wordt per trede sterker, in code.

## Hoe je hem krijgt

1. Reina laat een robijn uit haar schild vallen.
2. Duka geeft je een briefje: hij weet wie hem kan slijpen, maar niet wanneer die langskomt.
3. De **bloedweefster**, een oude vrouw, komt soms langs (dubbele knikkerzak, 2 op 6 per ronde) en blijft een ronde.
4. Het ritueel: je kiest een van je speren, die zijn eigen kracht verliest (een offer). Ze breekt de punt eraf, zingt,
   zet de robijn erop. Zo'n 30 s, en het bloed lokt hyena's en slangen (een hinderlaag; een vijand in de kring stopt het
   gezang). Klaar: de speer is de Robijnspeer.
Geen Duka- of Kivuli-scene zoals bij Kovu: de bloedweefster is een eigen, plechtige figuur. Nog geen art.

## Reina: het gevecht en de frames

| ontwerp | frames op main | |
| --- | --- | --- |
| jab, met stap | `jab` | er |
| tweede aanval | `dunk` (hop naar voren, beide schilden omlaag) | vervangt hoek en klap; `hoek` gaat eruit na testen |
| brul: tell, brul, bestuurd weglopen, dash met rugslag | `brul`, `dash` | er; de robijnflits in code |
| schijnbrul (tell, dan een jab) | `brul` begin plus `jab` | te knippen |
| idle, ren, remmen | `idle`, `loer`, `start`, `run`, `stop` | er |
| geraakt, wankel (ook de stun van de stokken) | `licht`, `zwaar` | er |
| dood | `dood` | er |
| dekking en counter (vangt en duwt weg) | | nog niet |
| spreuk vanaf 50% (gebaar, een andere vijand een rood bonusleven en een kleine boost) | | nog niet |
| stofschraap vanaf 25% (schild over de grond, stofwolk waarin alleen de robijnen gloeien) | | nog niet |
| open momenten (regel 19: hijgen, schouders los) | | nog niet, eerst in code (ademen, inzakken) |

Kern van het gevecht (details in `notities/rubywarden.md`):
- **Bokser met schilden.** Van voren blokt ze; wie blijft rammen wordt gevangen. Haar borst raak je als haar dekking open
  is (na de dunk, na de brul), dubbel, vanaf 50% driedubbel.
- **De brul**: ontwijken door buiten bereik te lopen, of de gok, een perfect getimede rol erdoor. Geraakt: 1,2 s bestuurd
  weglopen, en ze dasht en slaat je in je rug.
- **Toeval zoals bij Reinier**: aanval, lengte van de tell, doorpakken (2 op 6), de brul (komt altijd, nooit op een
  klok), de schijnbrul (1 op 4) en haar antwoord op een treffer (snel, midden, traag) uit knikkerzakken.
- **Speer of stokken**: Bhubesi vecht dichtbij (blokken, counter, grondklap), iets makkelijker. Mkuki speelt met afstand
  (prikken op de rand van haar bereik, na de brul de worp op haar borst, die het zwaarst telt), moeilijker met de grootste
  beloning.
- **Co-op en Survival**: aggro zoals Reinier (`REI.aggro`); een elite per keer, nooit samen met Reinier; in de lobby
  apart aan of uit; de host beslist, de stand gaat naar iedereen.

## Open

- Getallen: haar levens (voorstel 16, Reinier heeft 14), schade, tells, de treden van de Robijnspeer.
- Frames voor dekking, counter, spreuk, stofschraap.
- De robijnflits en de gloed in code; de kleuren naar de bandietkant (`notities/reina.md`).
- De bloedweefster: art en stem.

## Volgende stap

Reina als elite-vijand in code, naar het voorbeeld van Reinier (`REI`, `makeReinier`, `updateReinier`, `hitReinier`):
lui laden, een rij in de sandbox (regel 2), eerst idle, loop en jab, dan dunk en de brul. Een testlevel pas na
toestemming (regel 3).
