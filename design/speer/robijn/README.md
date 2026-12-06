# Robijnspeer

Een episch wapen voor later: een speer die sterker wordt naarmate je minder levens hebt (high risk, high reward).
Nog niet in het spel; de effecten (gloed als je leven laag is, bijvoorbeeld op de kleine robijn) komen later in code,
niet uit Grok.

Gekozen: ontwerp 2 uit de Grok-ronde van 06-12-2026, het bloedpact. Een lange robijn als punt, twee ijzeren haken als
hoektanden, een spiraal van rood leer om de schacht, een tweede kleine robijn in een ijzeren ring in het midden en een
ijzeren pin onderaan.

## Bestanden

- `speer_kleur.png`: de speer, verticaal, punt boven, transparante achtergrond (131 x 968, zo groot als Grok hem tekent).
- `speer_zones.png`: de zonekaart, op dezelfde pixels. Zwart is de omlijning en blijft altijd staan.
  - `#FF0000` robijn (de punt)
  - `#FF8800` robijn_klein (de robijn in het midden)
  - `#0000FF` ijzer_kop (haken en kraag)
  - `#00FFFF` ijzer_ring (de ring om de kleine robijn)
  - `#FFFF00` hout (de schacht)
  - `#00C800` leer (de spiraal)
  - `#8800FF` ijzer_punt (de pin onderaan)
- `omkleuren.py`: kleurt per zone om en houdt schaduw en glanslijnen:
  `python3 omkleuren.py uit.png robijn=#2E7BFF leer=#1F3E80`
- `bron/`: de drie ontwerpen van de ronde, de schone plaat (vlakke zones, `plaat_uitsnede_grok_4b2a56d7.png`), de
  robijn die als referentie diende en een blad met drie proef-omkleuringen.

## Grok

- Schone plaat (de bron van de zones): https://grok.com/imagine/post/4b2a56d7-ca83-4a59-ada8-ed858fa8d589
- Ontwerp 2: https://grok.com/imagine/post/5ac4ce40-3aab-4044-a533-54bccfcffcb0
- Ontwerp 1 (klauw): https://grok.com/imagine/post/371b5f5f-6db1-4f1d-a21f-921b3c012e62
- Ontwerp 3 (hartkooi): https://grok.com/imagine/post/845d40e2-ef94-4cf6-a842-bbf599775e9e

Het origineel van de schone plaat staat in `bron/plaat_grok_4b2a56d7.jpg` (1984 x 992, zoals Grok hem levert). De
uitsneden in `bron/` komen uit de browser; de speer heeft daarin dezelfde pixels, dus de zonekaart klopt op allebei.

## Nog te doen

- Een groene versie (#00FF00) of een plek in `MK_LOS` voor Amirs hand, de worp en de grond, zoals de Pathfinder.
- De mechaniek: meer kracht bij minder levens, met de gloed in code.
- Een grotere versie als hij groot in beeld moet (inventory, uitleg): opnieuw genereren op een staand canvas.
