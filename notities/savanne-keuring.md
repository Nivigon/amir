# Savanne keuring

Welke stukken Tom goedkeurde, wil aanpassen of niet meer op de savanne wil. Zijn antwoorden uit het artifact
"Savanne keuring" (claude.ai), overgenomen op 29-12-2026. Bouw je iets op de savanne, kijk dan eerst hier.

## Niet meer op de savanne
| stuk | gebruik in plaats daarvan |
| --- | --- |
| de oude grond (`design/grondrand.png`) en de grijze rotsgrond (`grondrand_rots.png`) | de kleigrond (`savGrond: true`) |
| het oude gras (`drygrass.png`) en de oude struik (`struik.png`) | `gras_a` tot `gras_c`, `struik_a` tot `struik_c` |
| het oude dorp, het kookafdak en de oude put (`design/village/`) | de hutten, het hoofdhuis, `put_steen`, `put_bruin` |
| de opblokken van de stad (`design/opblok/`) | de opstap van leem. In Ishmul blijven de opblokken gewoon |
| de oude kei en platte rots (`boulder.png`, `flatrock.png`) | de keien uit `design/rotsdecor/` |
| de oude rotswand (`cliff.png`) | de rustige wand (`cliff_rustig`) |

De oude levels zonder kleigrond (onder andere Test 1 tot 99) houden hun oude stukken: Tom, eind november: die mogen blijven.
Op de kleigrond regelt de code het: `klifRustigOp` kiest de rustige wand, en `vgImg` geeft het gras, de struik en de kei
voor de camera uit `design/savanne/voorgrond/` (veld `sav` en `hSav` in `VG_SOORT`). Het gras langs de voet van de wand
(`klifGrasTeken`) gaat mee. Die drie platen zijn uitsneden van `gras12w_B`, `struik12_B` en `kei_05`.

## Goedgekeurd
Kleigrond, kopse kant, strooisel, holle stam, acacia's, baobabs, dode bomen, struiken, grassen, takken voor de camera, leemopstap, stenen put,
bruine put, hutten (ook de achterste rij), hoofdhuis, wachthuis, graanschuren, tempel, wal, erfmuur, tenten, rustige wand,
zuilen, lage rotsen, savannerotsen, spawnrots, hangrotsen. De smalle tent blijft precies zoals hij is: de opening zit
bewust aan de zijkant, dat geeft diepte. Het skelet blijft voorlopig staan, Tom twijfelt nog.
Zonder antwoord: de kar met kist en de hangers. Die blijven zoals ze zijn.

## Aanpassen: eerst een beeld laten zien
| stuk | wat | hoe |
| --- | --- | --- |
| witte put, put met hefboom, loopput uit de stad | voor de savanne omkleuren naar leem; in Ishmul blijven ze wit | kleur, voorstel 29-12 |
| oranje opstap, ravijn, takel, bogen | rustiger en warmer; het ravijn krijgt ook het nieuwe gras | kleur, voorstel 29-12 |
| keien, brokken, grotkeien, rolkei | ronder en zachter | opnieuw tekenen |
| botten, schedels | zonder dikke zwarte lijn | opnieuw tekenen |
| schilden | Tom wil eerst het verschil zien | opnieuw tekenen, voor en na naast elkaar |
| doornbos, boma | rustiger | opnieuw tekenen |
| bergen, heuvels | daglichtkleuren; de acacia's op de heuvels hebben nog de oude vorm | kleur, heuvels opnieuw tekenen |
| oude poel | niets: het spel tekent zijn eigen water (`notities/water.md`) | geen |

### Stand op 29-12-2026: klaargezet, nog niets van in het spel
Tom heeft de kleuren nog niet goedgekeurd. Ga zo verder:
1. **Kleuren.** Het voorstel staat in `design/savanne/bron/kleurvoorstel_29-12.png`. Na zijn ja maakt `tools/savanne_kleur.py`
   de platen. De putten worden een eigen savanneversie naast de witte (Ishmul houdt de witte); de andere vervangen hun plaat.
   Daarna gen-klein, decor_webp en gen-offline-manifest. Op het ravijn komt het nieuwe gras (`ravijn_rand.png` heeft het oude
   gras in de plaat zitten, dat moet eruit; `ravijnGrasTeken` gebruikt het oude gras ook).
2. **Bergen en heuvels** (`design/bg/`): nog geen voorstel. Eerst een kleurproef in daglicht.
3. **Opnieuw tekenen in Grok**, met de skill grok-environment-asset en telkens het huidige stuk als basis: eerst de schilden
   (voor en na naast elkaar aan Tom laten zien), dan botten en schedels, keien, brokken, grotkeien en rolkei, doornbos en boma.
   Elk stuk eerst als beeld laten keuren. De grootte en de looplijn blijven gelijk.
4. **Skelet**: Tom twijfelt nog, vraag het hem voor je er iets aan doet.

De sneltoetsen uit hetzelfde artifact (T1 tot T8) bouwen we nu niet.
