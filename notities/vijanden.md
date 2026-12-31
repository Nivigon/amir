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
| schorpioen | `SCP_WALK`, `SCP_CHARGE`, `SCP_DOOD` | geen eigen notitie (zie "De dood van de schorpioen" hieronder) |
| hyena | `hyOmkeer`, `HY_OMKEER`, `HY.dood` | geen eigen notitie (zie `hyOmkeer` in notities/levels.md, en "De dood van de hyena" hieronder) |
| bandiet, de chaser (Asloper), de elite-garde | `BAN`, `BAN_GJ`, `BAN_OP`, `RAZ` | notities/bandiet.md |
| schildbandiet | `SCHB`, `SCHB_STAAT`, `EXE` | notities/schildbandiet.md |
| kooiman | `duel` en `kapot` in de spawn | notities/velden.md, notities/kooiman-baas.md (concept), notities/kooiman-bang.md (de kooi breekt) |
| kruisboogbandiet | `KRB` | geen eigen notitie (zie notities/index.md) |
| zweepman | `ZWM`, `ZWM2` | notities/zweepman.md |
| Jasusi, de spion | `JAS`, `RAID_JAS` | notities/spion.md |

## Elites

| elite | codenaam | notitie |
| --- | --- | --- |
| Reinier, de bijlveteraan (en Reinier v2) | `REI`, `REI2` | notities/reinier.md |
| Reina, de Rubywarden | `REINA` | notities/reina.md |
| Brinta (werknaam), de dierenhandelaar met haar slang (Brinta: Test 1 en 2) | `BRI` | notities/brinta.md |
| De Mfezi als elite, de cobra uit de kruik (Mfezi: Test 1) | `MFE` | notities/mfezi-elite.md |
| N'dondo, de lezer met de rode jas (Test 2, de sandbox, en een optie in Co-op en Survival) | `NDO`, `NAN` | notities/nando.md |

## Bazen

| baas | codenaam | notitie |
| --- | --- | --- |
| de panter (zwart, wit in de winter) | `k: 'panter'`, `boss: true` | geen eigen notitie |
| de baviaan (eindbaas in wording) | `BAVIAAN` | notities/baviaan.md |
| Nyundo (codenaam Brutus), baas van het plein | `BRU` | notities/brutus.md |
| Murghtaan, de hyenabaas | `MUR`, `MURC` | notities/episodes.md |

## Wat voor alle vijanden geldt (kort)

- Keien, ravijnen en treden houden vijanden tegen; de uitzonderingen staan bij regel 7 in `notities/regels.md`.
- Een open moment van een vijand beweegt altijd (regel 19).
- Een gewone vijand met een blade of een speer is open voor Full Circle als hij mist; de rest alleen met zand in de ogen (notities/combo.md).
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

## De dood van de schorpioen (28-12-2026)

Door Tom gekozen (voorstel 2 van 3). Hij ploft neer op zijn scharen, dan valt zijn staart achterover, en het laatste beeld
blijft als lijk liggen (`SCP_DOOD`: 12 beelden met een eigen duur, samen 0,64 s, in `enemies/schorpioen1/dood/`). `anker` is
de kolom die op `s.x` staat, zodat zijn kop op dezelfde plek blijft als in de loopbeelden.

- **De stap** (`scpDoodStap`): hij blijft in de staat `dying`, net als de slang, en zijn `hp` gaat op nul, zodat niemand hem
  nog meetelt. `mirL` onthoudt hoe hij stond: hij valt neer in die richting (vroeger klapte een lopende schorpioen om als hij
  stierf). Gewipt door de grondklap ploft hij pas als hij landt.
- **Stof en bloed** (`scpDoodFx`): twee zandwolken met korrels op de plof en een kleine als de staart valt (`scpStof`), tien
  druppels bij de treffer, van Amir af, die als spatjes blijven liggen, en vier spatjes onder hem bij de plof. In Co-op gaat
  alleen de klok `doodT` over de lijn; ieder rekent zijn eigen stof en bloed uit.
- **Opruimen** doet het gewone lijkenwerk: `LIJK_PLAFOND`, en `MPC.lijkWeg` in Co-op.
- Zijn de beelden nog niet geladen, dan vervaagt hij zoals vroeger (`doodOud`).

In de sandbox: de knop **Schorpioen: dood**. Nakijken: `node tools/schorpioen_dood_test.js`.
