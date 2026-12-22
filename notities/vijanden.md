# Vijanden, elites en bazen (overzicht)

Een kaart, geen uitleg: per tegenstander de codenaam en de notitie waar het echte verhaal staat.
De regels voor wat jij mag neerzetten staan in `notities/regels.md` (regel 7, 12 en 19).

## Drie soorten

- **Vijanden**: mag je in de sandbox en in een testlevel gewoon neerzetten.
- **Elites**: Reinier en Reina. Geen baas (regel 12), wel een eigen map onder Elite tests.
- **Bazen**: alleen na toestemming van de opdrachtgever, per geval (regel 12).

## Vijanden

| vijand | codenaam | notitie |
| --- | --- | --- |
| zandslang, zwarte slang, knockslang, fosforslang | `SNAKE_DIRS`, `SLANG_DOOD`, `KOP` | notities/slangen.md |
| schorpioen | `javTegenDak` (projectiel) | notities/speer.md |
| hyena | `hyOmkeer`, `HY_OMKEER`, `HY.dood` | geen eigen notitie (zie `hyOmkeer` in notities/levels.md, en "De dood van de hyena" hieronder) |
| bandiet, de chaser (Asloper), de elite-garde | `BAN`, `BAN_GJ`, `BAN_OP`, `RAZ` | notities/bandiet.md |
| schildbandiet | `SCHB`, `SCHB_STAAT`, `EXE` | notities/schildbandiet.md |
| kooiman | `duel` en `kapot` in de spawn | notities/velden.md, notities/kooiman-baas.md (concept), notities/kooiman-bang.md (de kooi breekt) |
| kruisboogbandiet | `KRB`, `KRB_HOORN` | geen eigen notitie (zie notities/index.md) |
| zweepman | `ZWM`, `ZWM2` | notities/zweepman.md |
| Jasusi, de spion | `JAS`, `RAID_JAS` | notities/spion.md |

## Elites

| elite | codenaam | notitie |
| --- | --- | --- |
| Reinier, de bijlveteraan (en Reinier v2) | `REI`, `REI2` | notities/reinier.md |
| Reina, de Rubywarden | `REINA` | notities/reina.md |

## Bazen

| baas | codenaam | notitie |
| --- | --- | --- |
| de panter (zwart, wit in de winter) | `k: 'panter'`, `boss: true` | geen eigen notitie |
| de baviaan (eindbaas in wording) | `BAVIAAN` | notities/baviaan.md |
| Nyundo (codenaam Brutus), baas van het plein | `BRU` | notities/brutus.md |
| Murghtaan, de hyenabaas | `MUR`, `MURC` | notities/episodes.md |
| Andre (Baba Ndre), de oude veteraan met schild en mace, baas in de arena (ontwerp; nu alleen de animaties) | `ANDRE` | notities/andre.md |

## Wat voor alle vijanden geldt (kort)

- Keien, ravijnen en treden houden vijanden tegen; de uitzonderingen staan bij regel 7 in `notities/regels.md`.
- Een open moment van een vijand beweegt altijd (regel 19).
- Een kans gaat met een knikkerzak (regel 16).
- Mens-vijanden (bandiet, schildbandiet, kooiman, kruisboogbandiet, zweepman) horen je met `sneak` (notities/sneak.md).
- Een nieuwe vijand toevoegen: "Een vijand of prop toevoegen" in `notities/levels.md`; de art-kant in `notities/art-stijl.md`.

## De dood van de hyena (13-12-2026)

De gewone hyena smakt uit de ren op de grond, schuift door en blijft liggen (`HY.dood`: 17 beelden op 16 fps in
`enemies/hyena/dood/`, uit de Grok-clip 377fdf98 in `dood/bron/`, geknipt met `tools/hyena_dood_knip.py`: de clip vanaf
beeld 32, want 26 tot 31 morphen, en de groene en roze tint op achterpoten en staart teruggezet naar het bruin van het
lijf). Het laatste beeld blijft als lijk liggen, zonder te vervagen (`LIJK_PLAFOND` ruimt op). Ook dood volgt hij zijn
vloer (`opstapVolg`, `rijsDraagtMob` in de dood-tak van `updateHyena`): gestorven halverwege een opstapje bleef het lijk
anders op die tussenhoogte boven de grond hangen (17-12-2026). Bij het begin van zijn dood
een keer beslist (`doodNieuw`, `hyDoodSet`): heeft zijn bank een doodset, dan de nieuwe dood, anders omvallen en vervagen
zoals vroeger (`HY_FALL_T`; de witte hyena van de winter). De tuig-skin van de karavaan heeft een eigen doodset met het
tuig om (zie notities/karavaan.md). De doodsjank (`SFX_HYENA_DOOD`, `sounds/hyena_dood.mp3`, ElevenLabs, getrimd en
genormaliseerd) klinkt zacht (vol 0,4) bij het begin van zijn dood, ook bij een gast in Co-op, voor elke hyena (ook de
witte). Nakijken: `node tools/hyena_dood_test.js`.
