# Vijanden uit elkaar houden

Staan er een paar vijanden van dezelfde soort op dezelfde plek, dan zie je er maar een. `scheidMobs` geeft ze elk
beeld een zacht duwtje uit elkaar, via hun eigen move (dus nooit over een kei, ravijn of wand, regel 7), met een
easing (`MOB_SCHEID_K`). Alleen wie op dezelfde vloer staat (`MOB_SCHEID_HOOG`) en alleen binnen een soort.

| soort | afstand | houding |
| --- | --- | --- |
| bandiet | `BAN_SCHEID` (290 canvas-px, ongeveer 1,0 Amir) | `banScheidHouding` |
| kooiman | `KOOI_SCHEID` (380 canvas-px, ongeveer 1,1 Amir) | `kooiScheidHouding` |
| schildbandiet | `SCHB_SCHEID` 0,9 Amir | `schbScheidHouding` |
| hyena | `HY_SCHEID` 0,8 Amir | `hyScheidHouding` |
| zandslang (`kind: 'groen'`) | `SLANG_SCHEID` 0,75 Amir | `slangScheidHouding`, move `slangScheidMove` |
| kruisboogbandiet | `KRB_SCHEID` 0,6 Amir | `krbScheidHouding`, move `krbScheidMove` (zie hieronder) |

Een soort kan ook paren overslaan (het laatste argument van `scheidMobs`, `paar(a, b)`): de kooiman zonder kooi en die
met kooi lopen langs elkaar heen (`kooiScheidPaar`, zie notities/kooiman-bang.md).

De houding zegt per vijand: 0 gewoon (allebei de helft van de duw), 1 in zijn aanval (hij schuift niet, de ander krijgt
de hele duw), 2 uitgeschakeld of geregisseerd (geen scheiding, de ander loopt langs hem heen).

Wie geraakt is of bijkomt, staat de hele tijd op houding 2, niet alleen tijdens de flits. De bandiet: `rust` na een
treffer, shove, grondklap of terugslag (`rustEigen` is dan `false`, of hij is nog `traag`). Alleen de rust na zijn eigen
slag of worp (`rustEigen: true`) blijft houding 1. De schildbandiet: `flinch` en de `stil` na de terugslag. Daarvoor zakte
een bandiet na de flits van 0,3 s naar houding 1 en stond hij na de terugslag van Full Circle (`rust` 1,2 s) bijna een
seconde als een muur: wie achter hem op Amir af rende, kreeg de hele duw en bleef op zijn plek rennen.

## Waarom de houding nodig is

Uitgezocht per soort voor de uitbreiding (november 2026):

- **Schildbandiet**: in de sprong (`strike` vanaf `SCHB.leapVan`, en `vault`) zet de engine zijn x elk beeld op de baan
  van `leapVan` naar `leapDoel`; de landing ligt al vast in `schbMik` (de speerpunt van Amir, hooguit `SCHB.sprongMax`).
  Een duw werd daar overschreven (haperen) of verschoof in de tell zijn afzet. Er is geen minimale afstand voor de
  inzet (`SCHB.aanval` 2,1 Amir), dus een duw naar voren kan de sprong niet onmogelijk maken. `flinch` en `stil` staan
  ook vast; `exe`, blind en stun doen niet mee.
- **Kooiman**: de klapzone van de smash rekent vanaf `s.x` (`KOOI_SMASH.near/far`); voor deze uitbreiding werd hij ook
  tijdens de smash geduwd. Nu is alleen `drag` en `duw` los. Het duel met de vogel en de freeze (`kooiVries`) staan in
  hun regie.
- **Hyena**: `telegraaf` staat vast. De `storm` doet niet mee (houding 2): op houding 1 kreeg een hyena die in de weg
  stond elk beeld de hele duw in de stormrichting, en sleepte de renner hem mee (december 2026). De roedel van Murghtaan heeft zijn eigen trapjes (`gapPlus`, `murcRoedelRij`) en doet niet mee,
  net als een hyena die wegrent of nog buiten beeld wacht.
- **Zandslang**: wie wacht en weer buiten `snakeStopGap + 18` geduwd werd, ging weer kruipen; `wait` en `bite` staan
  daarom vast. Patrouille, blind en sterven doen niet mee.

## Bewust erbuiten

- De spuwers (zwarte slang, knockslang) houden zelf afstand, de fosforslangen hebben hun eigen spreiding (`FOSFOR.achter`).
- De zweepman heeft een eigen houd-afstand (hij sluipt achteruit) en een gescripte fase 2 (`ZWM2`); een duw gaf gebibber.
- Schorpioen en goudaapje hebben geen move met botsing en komen zelden met veel tegelijk.
- Tussen soorten (een bandiet en een schildbandiet) scheidt het nog niet: `scheidMobs` heeft een afstand en een move per
  lijst. Dat is stap 2: een afstand per paar (de halve breedtes samen) en elke vijand met zijn eigen move.

Wat er overblijft (een maat die tegen de duw in loopt, rent of kruipt dan op zijn plek) is hetzelfde als bij de bandiet.

## De kruisboogbandiet

Twee schutters die naar dezelfde rand liepen, stonden op precies dezelfde plek. Een gewone duw kan hier niet: hij blijft
staan zodra hij Amir ziet (`KRB.see`), dus een maat die buiten zicht geduwd werd, ging weer lopen, werd weer
teruggeduwd en schoot nooit. Daarom (december 2026, Tom: zichtbaar meer, maar allemaal in bereik en allemaal schieten):

- **Wie loopt, loopt erdoor** (houding 2), net als wie zoekt naar een vrije baan (`s.zoek`), blind is, aan de speer
  hangt, met de hoorn ontwijkt of dood is. Zo houdt niemand een ander buiten bereik.
- **Alleen het blinken (`slot`) staat vast**: dan liggen de richting en de punt vast. Herladen, de terugslag en
  achteruit wijken mogen schuiven (op houding 1 stonden ze bijna altijd vast en ging er niets uit elkaar).
- **De voorste staat vast** (`krbScheidHouding`): wie het dichtst bij Amir staat, binnen de afstand, op houding 1; bij
  gelijke afstand de eerste in de lijst. De achterste krijgt de hele duw, dus naar achteren.
- **De achterste schuift niet buiten bereik** (`krbScheidMove`): niet verder dan `KRB_SCHEID_MAX` (1180 px van Amir,
  binnen `KRB.see`), niet uit beeld als hij `inBeeld` heeft, en niet waar zijn baan dichtzit (`krbBaanVrij`). Kan hij
  niet verder, dan staan ze deels over elkaar: schieten gaat voor netjes staan.
- **Niet tegelijk blinken** (`krbBuurSlot`, `KRB_SCHEID_SLOT` 0,15 s): blinkt een buurman net, dan wacht hij even met
  zijn slot. Twee schoten in plaats van een dubbel. Hoort bij **Uit elkaar**: uit, dan blinken ze weer tegelijk.
- **De voorste vooraan**: ze worden getekend van ver naar dichtbij, zodat de voorste over de achterste valt.

Proefrit: `node tools/kruisboog_scheid_test.js [map]` (drie op een plek, links in de sandbox: rechts staat de muur).

## Sandbox

Onder Vijanden, **Groepen**: 4 bandieten, 3 schildbandieten, 3 kooimannen, 3 hyena's, 4 zandslangen of 3 kruisboogbandieten op precies
dezelfde plek (`SB_GROEP_N`). **Uit elkaar** zet `mobScheidAan` aan en uit, voor alle soorten, om het verschil te zien.

## Het aanvalsticket

De scheiding houdt ze uit elkaar, het aanvalsticket (`notities/ticket.md`) bepaalt wie er aanvalt. Wie aan de beurt is
en op Amir af loopt (`ticketDoorloop`) heeft houding 2 bij de bandiet en de schildbandiet: hij loopt langs de wachters
heen in plaats van ze Amir in te duwen. Op het keuzescherm van Test 96 zet **Spread out** de scheiding uit.
