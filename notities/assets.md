# Assets

## Welk script na welke wijziging

Welk script draai je na welke wijziging:

- **De bijgesneden versies** (`snij/`, notities/snijden.md) maakt `gen-offline-manifest.py` vanzelf: het spel laadt die, dus sla dat script nooit over na een nieuwe of vervangen sprite.
- **Sprites toegevoegd, vervangen of weggehaald** → `python3 tools/gen-klein.py` en daarna
  `python3 tools/gen-offline-manifest.py` (in die volgorde). Het eerste print de lijst voor
  `KLEIN_FAM`, het tweede werkt de offline-download bij, inclusief de arena-set (`ARENA_MAPPEN` en
  `ARENA_SOORTEN`, de knop **Alleen de Arena modus**: de basis plus de vijanden die in de arena aan staan).
  Een nieuwe soort in `SB_ARENA_SOORTEN` krijgt een regel in `ARENA_SOORTEN` (en, laadt hij niet in zijn
  make-functie, een in `SB_ARENA_LAAD`); raakt de wijziging de arena, draai dan ook `node tools/arena-assets.js`.
- **De Impundulu Seed** (`items/phoenix/bron/`, `sounds/impundulu/bron/`) → `tools/phoenix_item.py` (het zaad en zijn icoon, `KEUZE` wisselt) en `tools/impundulu_geluid.sh`, daarna `gen-offline-manifest.py`
- **Een ring (`items/buit/bron/ring_*`)** → `python3 tools/ring_knip.py` (knipt hem van het wit en maakt de veren iets lichter).
- **De kalebas of de vlam van de vuurspuwer** (`karakters/amir/vuur/items/kalebas_*.png`, `vlam_0.png`) → `python3 tools/kalebas_icoon.py` (de kalebas van de drie upgrades aan zijn riem, `kalebas_*_1` tot `_3`, en de winkelplaatjes), daarna `gen-offline-manifest.py`
- **De gewone fakkel van de vuurspuwer** (`karakters/amir/vuur/bron/kampvuurtak/`) → `python3 tools/vuuramir/tak.py` (`items/tak_*.webp`; neem de maten die hij print over in `VA.tak`), daarna `gen-offline-manifest.py`
- **De robijnfakkel** (`karakters/amir/vuur/bron/robijnfakkel/`) → `python3 tools/vuuramir/robijn.py` (`items/robijn_*.webp`; neem de maten die hij print over in `VA.robijn`), daarna `gen-offline-manifest.py`
- **De fakkel van Ilúvatar** (`karakters/amir/vuur/items/fakkel_*.png`, of de kleuren in `VA.wit`) → `node tools/iluvatar_icoon.js` (het plaatje van Ilúvatar torch in de winkel), daarna `gen-offline-manifest.py`
- **De rust, flex, sprong, buk of fontein van de vuurspuwer opnieuw gebakken** → `python3 tools/vuuramir/vuist.py` (de vuist om de steel, een keer), daarna `gen-offline-manifest.py`
- **De Heavy Iron Torch** (`karakters/amir/vuur/bron/heavy_iron_torch/`) → `python3 tools/vuuramir/korf.py` (`items/zwaar_*.webp`; neem de maten die hij print over in `VA.korf`), `node tools/zwarefakkel_icoon.js` (het winkelplaatje), daarna `gen-offline-manifest.py`
- **De stoot van de vuurspuwer** (set `stoot`) → `node tools/stoot_icoon.js` (het plaatje in de winkel, `items/winkel/stoot.png`), daarna `gen-offline-manifest.py`
- **Bodem of sneeuwdek** (`grondrand_rots.png`, `sneeuwlaag_25..100.png`) → `tools/sneeuwdek.py`
- **Run van de baviaan** → `tools/baviaan_run_fix.py`
- **`design/grot/rots_vulling.png`** → `tools/rots_vulling.py`
- **Speerteken** → `tools/speerteken.py`
- **Slangen** (zand, roet, knock, mfezi, brinta) → `tools/slang_kleur.py`; veranderen de kleuren, dan ook `tools/slang_kaart.py` (de grote slangen op de kaarten van The Snake Pit, `enemies/slang_kaart/`) en `gen-offline-manifest.py`
- **De Mfezi als elite** (`enemies/mfezi_elite/`) → `tools/mfezi_elite_bak.py`, dan `tools/mfezi_kleur.py` (kleuren) voor de plas `tools/mfezi_plas.py` en voor de takel `tools/mfezi_takel.py`, daarna `gen-offline-manifest.py`. Geen kleine versie nodig.
- **Het opengeslagen Kill Book** (`design/killbook/open_boek.webp`, uit `design/killbook/bron/`) → `python3 tools/killbook_boek.py`, daarna `gen-offline-manifest.py`. Geen kleine versie nodig.
- **Het stuk gescheurde bladzijde** (`items/buit/pagina_<id>.webp`, KBS) → `python3 tools/pagina_stuk.py`, daarna `gen-offline-manifest.py`. Geen kleine versie nodig.
- **Een portret in het Kill Book** (een vijand erbij, of een nieuw beeld) → `python3 tools/killbook_portret.py`, daarna `gen-offline-manifest.py`. Geen kleine versie nodig.
- **Het houten zwaard van de sparringpartner** (`enemies/bandiet_hout/`) → `python3 tools/bandiet_hout.py` (doet `klein/` zelf mee; volle kleur als webp, want met een palet van 256 kleuren werd zijn jas korrelig), daarna `gen-offline-manifest.py`; ook na een nieuwe run, slag, idle of flinch van de bandiet
- **Een paars randje om een figuur** (magenta dat van de Grok-clip overbleef; gedaan voor de dorpelinge en de dorpswachter) → `python3 tools/paarse_rand.py <map>`, daarna `gen-offline-manifest.py`. Alleen de rand krijgt de kleur van het schone punt ernaast. Bouw je de dorpswachter opnieuw uit de clips, draai hem dan daarna weer
- **Elite-garde** → `tools/bandiet_elite_kleur.js`, daarna `gen-klein.py` en `gen-offline-manifest.py`
- **Kooi-plaat van de kooiman** → `tools/kooi_kleur.py`, daarna `gen-klein.py` en `gen-offline-manifest.py`
- **Schildbandiet** → `tools/schildman_kleur.py`, daarna `gen-klein.py` en `gen-offline-manifest.py`. Het bandietpalet is zijn standaard: elke nieuwe export (lijf, schild, executie) zet je in de speelmap en haal je meteen door dit script, ook als er niemand om de kleuren vraagt. Het zet frames in de oude kleuren eerst in `enemies/schildbandiet/bron/` (de oude kleuren blijven bewaard), kleurt ze om en meldt FOUT als er nog een in de oude kleuren staat
- **Reinier 1** (`enemies/reinier/`, een frame erbij of vervangen: zet het in `enemies/reinier/bron/bijl_oud/` met de oude bijl, of in `bron/` als hij al de nieuwe heeft) → `tools/rei_bijl_wissel.py` (de nieuwe bijl, de tandenknots, in plaats van de oude; met `--blad map` om na te kijken), dan `tools/rei_opfris.py` (crème kleed, lichten, scherpte, de bijl blijft), dan `tools/rei_speer_anker.py` (waar een speer in zijn lijf zit, `speer` in `reinier.json`; met `--blad` een contactblad om na te kijken), daarna `gen-offline-manifest.py`
- **Het hijgen van Reinier 1** (set `hijg`, uit de Grok-lus in `enemies/reinier/bron/hijg/hijg_lus/`) → `tools/rei_hijg.py` (`--blad map` om na te kijken), dan `rei_opfris.py`, `rei_speer_anker.py`, `rei_gloed.py` en `gen-offline-manifest.py`
- **De gloed op de bijl van Reinier 1** (`enemies/reinier/gloed/`, ook na elke nieuwe export van Reinier 1 en na `rei_opfris.py`) → `tools/rei_gloed.py` (met `--blad map` een contactblad om na te kijken), daarna `gen-offline-manifest.py`
- **Reinier v2** (`enemies/reinier2/`, een nieuwe export uit `tools/rei2_export.py`) → `tools/rei2_kleur.py` (de kleuren van de oude Reinier, uit `bron/`) en `tools/rei2_kleur.py --midden`, daarna `gen-offline-manifest.py`
- **Reina** (`enemies/reina/`, een nieuwe plaatsing uit de schildentool) → `enemies/reina/bron/bak.py schilden.json uitmap` `enemies/reina/bron/ontgroen.py uitmap` en `enemies/reina/bron/ontoker.py uitmap dunk` en `tools/reina_kleur.py uitmap` (het palet Indigo) en `tools/reina_rand.py uitmap` (de dunne rand, altijd als laatste), de frames en `reina.json` naar `enemies/reina/`, dan `tools/reina_anker.py` (het anker per beeld, `rok`), daarna `gen-offline-manifest.py` (zie `notities/reina.md`)
- **Jasusi, de spion** (`enemies/jasusi/`, een nieuwe of opnieuw geknipte set) → `tools/jasusi_dolk.py` (de groene dolk naar staal, de restjes in zijn hand naar huid), `tools/jasusi_kaftan.py` (het mosterdgeel naar ongebleekt katoen), daarna `gen-offline-manifest.py`. Een nieuw geknipte set alleen: met `--sets naam` bij allebei
- **Het herstel en de inzet van Jasusi** (`enemies/jasusi/herstel/`, `inzet/`, uit de Grok-clips `aanval_herstel_clip_grok_*` en `aanval_inzet_clip_grok_*` in `bron/`) → `tools/jasusi_herstel_inzet.py` (keyen, maat en plek op de aansluitframes, de voet van de inzet vast; de maten die het print gaan in `JAS.sets.herstel` en `inzet`), (maakt ook de Grok-lijn dunner), dan `jasusi_dolk.py` en `jasusi_kaftan.py` met `--sets herstel,inzet`, daarna `gen-offline-manifest.py`; nakijken met `node tools/jasusi_naad_test.js`
- **Zweepman** → `tools/zweepman_kleur.py`, daarna `gen-klein.py` en `gen-offline-manifest.py`. Net als bij de schildbandiet is het bandietpalet zijn standaard: een nieuwe export zet je in `enemies/zweepman/lagen/` en haal je door dit script; de oude kleuren gaan naar `bron/`
- **Kruisboogbandiet** → `tools/kruisboog_kleur.py`, daarna `gen-offline-manifest.py`. De export uit de Animeer tool (felle kleuren, schouderstuk erop) staat in `enemies/kruisboog/bron/`; het script schrijft de speelversie in het bandietpalet naar `enemies/kruisboog/<set>/`
- **Stenen bogen** (`design/boog/`, uit de platen in `bron/`, met hun sneeuw- en savanneversie en het masker van de opening, `_gat.png`) → `tools/boog_vulling.py` (alleen de maskers: `--gat`), daarna `gen-offline-manifest.py`
- **Schade in de pleinvloer van Nyundo** (`design/stad/plein_schade_*.png`, `plein_brokken.png`, uit de Grok-platen in `design/stad/bron/`) → `tools/plein_schade.py`, daarna `gen-offline-manifest.py`; nieuwe brokken geven nieuwe rechthoeken voor `BRU_SCHADE.brokken`
- **Nyundo** (`enemies/brutus/frames/`, ook na `tools/brutus_donker.py`) → `tools/brutus_spleet.py` (de spleet tussen steel en bal van de knots) en `tools/brutus_rand.py` (de stippelrand om de donkere set), daarna `gen-klein.py` en `gen-offline-manifest.py`
- **Het bloed onder Nyundo als hij in zijn knots valt** (`design/bloed/nyundo_stroom.png`, uit het lijk van de schildman) → `tools/nyundo_bloed.py`, daarna `gen-offline-manifest.py`
- **De diepe stadspoort** (`design/stad/poort_diep/`, uit de Grok-platen in `bron/`) → `tools/poort_diep_bak.py` (numpy en pillow), daarna `gen-offline-manifest.py`. Geen kleine of witte versie nodig.
- **De haven van Kofara** (`design/stad/haven/`, uit de Grok-platen in `bron/`) → `tools/haven_bak.py` (of een deel, zie `notities/haven.md`), daarna `gen-offline-manifest.py`
- **De koereiger** (`design/koereiger/*.webp`, `blad.png`, `koereiger.json`, uit de Grok-clips in `bron/`) → `tools/koereiger_knip.py` (pip: opencv-python-headless, pillow), daarna `gen-klein.py` (de vijf vellen staan er bij naam in, als webp) en `gen-offline-manifest.py`
- **Joyembe en zijn wachten** (`enemies/bandiet_joyembe/`, `enemies/schildbandiet/wacht1/`, `wacht2/` en `leer/`) → na een wijziging aan `enemies/bandiet/` `tools/joyembe_maak.py`, na een wijziging aan de lagen of de executie van de schildbandiet `tools/joyembe_wachten.py` en `tools/joyembe_schild.py` (pip: opencv-python-headless, scipy, pillow), daarna de kleine set van alleen die mappen (`verwerk` uit `gen-klein.py`) en `gen-offline-manifest.py` (`notities/joyembe.md`)
- **De raaf** (`design/raaf/*.webp`, `raaf.json`, uit de Grok-clips in `bron/`) → `tools/raaf_knip.py`, en voor de jacht van Ring of Ravens (`duik`, `klim`, `bocht`, `land`, `jager.json`) `tools/raafjager_knip.py` (pip: opencv-python-headless, pillow), daarna voor Rosa `tools/rosa_kleur.py` (haar rode vellen in `design/raaf/rosa/`), `gen-klein.py` en `gen-offline-manifest.py`
- **Kelderluik** (`design/stad/kelder/wig.png` en `luik.png`, uit de Grok-platen in `bron/` en de textuur van `gevel.png`) → `tools/kelder_knip.py`, daarna `gen-offline-manifest.py`; een ander canvas vraagt nieuwe maten in `KELDER`
- **Kelder van voren en aanbouw** (`design/stad/kelder_voor/dicht.png`, `design/stad/aanbouw/aanbouw_b.png`, uit de Grok-platen in hun `bron/`) → `tools/kelder_voor_knip.py`, daarna `gen-offline-manifest.py`; het script print de maten voor `KVOOR`. Een `proef/`-map gaat niet mee offline
- **De Waterhof** (`design/stad/waterhof/`: de leeuwenfontein en de drie stukken aquaduct, uit de Grok-platen in `bron/`) → `tools/waterhof_knip.py` (de maten die het print in `AQUADUCT` en `WATER.soort.fontein.vormen.leeuw`), daarna `gen-offline-manifest.py`
- **De brekende plank van de brug** (`design/stad/brug_plank.png`, na een wijziging aan `galerij.png` of aan `TINT`) → `tools/brug_plank_bak.py` (ook de witte en de kleine versie; drukt de maten voor `BRUG_PLANK.vel` af), daarna `decor_webp.py` en `gen-offline-manifest.py`
- **De stenen boogbrug** (`design/stad/waterhof/brug_boog.png`, uit `bron/brug_boog_uitsnede.jpg`) → `tools/brug_boog_knip.py`, daarna `gen-offline-manifest.py`; een andere plaat vraagt nieuwe maten in `BOOG`
- **Het nieuwe tasscherm** (`design/tas_ui/`: `tas_basis.png`, `basis_caravan_pack.png`, `laag_*.png`, `vak.png`, `vak_goud.png`, `uitlegbord.png`, uit de Grok-bronnen in `bron/`) → `tools/tas_ui_bak.py` (pip: opencv-python-headless), daarna `gen-offline-manifest.py` zodra het spel ze gebruikt
- **De houw van N'dondo** (`enemies/nando/beeld/k92` tot `k94`, uit u92 tot u94 en `zwaard.png`) → `tools/nando_houw.py`, daarna `gen-offline-manifest.py`
- **Het achterste been van N'dondo** (tien beelden `a84` tot `b98`, uit `enemies/nando/bron/been/`) → `tools/nando_been.py`, daarna `gen-offline-manifest.py`
- **De ren van N'dondo** (twintig beelden `h3` tot `h143`, uit de Grok-clip `rennen_grok_763dc4bd`) → `tools/nando_ren.py`, daarna `gen-offline-manifest.py`
- **De kist van N'dondo** (`design/kist_nondo/`, uit de Grok-beelden in `bron/`) → `tools/kist_nondo_knip.py` (het print de maten voor `KIST.nando`), daarna `gen-offline-manifest.py`
- **Fontein** (`design/stad/fontein.png`, uit de Grok-plaat in `design/stad/bron/fontein.webp`) → `tools/fontein_knip.py`, daarna `gen-offline-manifest.py`; een nieuwe plaat vraagt nieuwe maten in `WATER.soort.fontein`
- **Winkelspullen, het derde vel** (`design/stad/binnen/spul_*.png`, uit `bron/spullen_vel3.png`) → `tools/spul_knip.py`, daarna `gen-offline-manifest.py`
- **Winkelinrichting** (`design/stad/binnen/toonbank_leem.png`, `plank_pin.png`, `wand_*.png`, `kruik_groot.png`, `zak_*.png`, `manden.png`, uit `bron/winkel_b.jpg`) → `tools/winkel_b_knip.py`, daarna `gen-offline-manifest.py`
- **Duka en Kovu** (`karakters/duka/kovu1` tot `kovu5` en `kovu.json`, uit de clips in `karakters/duka/kovu_bron/`) → `tools/duka_kovu_knip.py` (met `--blad map` een contactblad met het anker en de as), daarna `gen-offline-manifest.py`
- **De arenameester** (`karakters/arenameester/`, uit de Grok-clips in `bron/`) → `tools/arenameester_knip.py` (`--blad bestand` om na te kijken; de maten in `am.json` gaan in `AM.sets`), daarna `gen-offline-manifest.py`
- **De lege arena** (`design/arena/achter4_leeg.webp`, The Snake Pit) → `python3 tools/arena_leeg.py` (uit `achter4.webp`; `--blad pad.png` om na te kijken), daarna `gen-offline-manifest.py`. Een nieuwe `achter`-plaat: draai hem opnieuw en kijk de stukken in `BEWAAR` en `STUKKEN` na
- **De richel** (`design/opblok/richel.webp`, uit `design/opblok/bron/richel_e4777790-7466-4e56-95cf-989d4a735930.png`): wit weggeknipt (de grootste vorm, gevuld, 1 px krimp), bijgesneden en op 480 breed; maten in `OPBLOK.richel` (w 1,14 en h 0,302 Amir, `voet` 0,30: midden in het loopvlak). Geen klein-versie (de opblokken hebben die niet)
- **De mensen op de looprand weg uit de plaat** (`design/arena/volk_l.webp`, `volk_r.webp`) → `python3 tools/arena_rand_volk.py` (`--blad pad.png` om na te kijken; de plekken naar `volk` in `ARN_META`), daarna `gen-offline-manifest.py`. De middelste drie: `tools/arena_bres_volk.py`
- **De bres in de looprand** (`design/arena/bres1.webp`, `bres2.webp`, uit de Grok-edits in `design/arena/bron/`) → `python3 tools/arena_bres_bak.py bron uit` (zonder puin: de kaal-bron, met `--puin-van` en `--puin` voor het losse puin; plek naar `bressen` in `arena.json`), daarna `gen-offline-manifest.py` (de arena zit niet in `klein/`), en de maten ook in `ARN_META` in de HTML. Een nieuwe `achter`-plaat met een ander muurstuk op die plek: opnieuw editen in Grok. Verandert het publiek op `achter4.webp`: ook `python3 tools/arena_bres_volk.py` (het lapje `bres_volk.webp` dat de mensen op de plek van de bres weghaalt)
- **De spullen van de winkels met diepte** (`design/kamer/winkel.webp`, `winkel_mat_*.webp`, uit bestaande plaatjes) → `python3 tools/kamer_winkel_bak.py` (neem de rijen die hij print over in `KAMER_SPUL`), daarna `gen-offline-manifest.py`. Geen kleine versie nodig. Kofara, de trap, de deur en het speerrek (`winkel2.webp`, `kofara_*.webp`, bronnen in `design/kamer/bron/winkel2/`) → `python3 tools/kamer_winkel2_bak.py`.
- **De deuropeningen met een doek in de winkels** (`design/kamer/deuren.webp`, uit `gevel.png`, `binnen/deur*.png` en `gordijn/`) → `python3 tools/kamer_deur_bak.py` (neem de rijen die hij print over in `KAMER_SPUL`), daarna `gen-offline-manifest.py`.
- **De zijdeur van de koepelhutten** (`design/kamer/hut_zijdeur.webp`, uit `koepel.webp` en `kofara_muur.webp`) → `python3 tools/kamer_hutdeur_bak.py`, daarna `gen-offline-manifest.py`.
- **De grond onder de winkels, de trap en het opstapje** (`design/kamer/grond_*.webp`, `trap_hoog.webp`, `opstapje.webp`, uit bestaande plaatjes) → `python3 tools/kamer_grond_bak.py`, daarna `gen-offline-manifest.py`.
- **De dode bijl van Duka** (`design/kovu/bijl_dof.png` en `design/kovu/breek/dof/`, uit `bijl.png` en de breekanimatie, ook na `tools/kovu_breek.py`) → `tools/kovu_dof.py` (`--blad bestand` om na te kijken), daarna `gen-offline-manifest.py`
- **Martine, de gifvrouw** (`karakters/martine/`, uit de Grok-clips in `bron/`) → `tools/martine_knip.py` (`--blad bestand` om na te kijken; de sets, maten en ketens in `mt.json`, uitleg in `karakters/martine/README.md`), daarna `gen-klein.py` en `gen-offline-manifest.py` (de map staat niet in de lijst van `gen-klein.py`: het spel laadt de grote frames en schaalt ze bij het uitpakken zelf, `mtBmpMaat`). Na nieuwe frames van een loop of draai: `python3 tools/martine_voet.py` meet de voet die op de grond staat en geeft de regels voor `MT.stap`. De rook en het oplosmasker van de proeven staan in `design/martine/` (`rook.png`, `oplos.png`, 124x114)
- **De spullen van Bibi Shani** (`items/shani/`) → `tools/shani_items.py` (kalebassen en tegengif uit de Grok-vellen in `items/shani/bron/`, met maskers en voorgekleurde voorbeelden), daarna `gen-offline-manifest.py`
- **Kivuli** (`karakters/kivuli/`, uit de Grok-clips van Tom) → `tools/kivuli_knip.py <map met de mp4's>` (frames komen half getemperd uit `DIM`; de lantaarn: `tools/kivuli_lantaarn.py`), daarna `gen-offline-manifest.py`
- **Bibi Shani, de riem** (haar winkelscherm, `design/shani/riem.png`) → `tools/shani_riem.py [bron]` uit `design/shani/bron/`; mockup in het spel: `tools/shani_riem_mockup.js` (zie `notities/shani.md`)
- **De slangenkop** (`enemies/slang_kop/<kleur>/`, uit de Grok-koppen in `bron/`) → `tools/slang_kop.py`, daarna `gen-offline-manifest.py`
- **De slang van Sack o' Fangs** (`enemies/slang_kivuli/`, zwart met gouden banden, uit `enemies/slang2/`) → `tools/slang_kivuli.py`, daarna `gen-offline-manifest.py`
- **Vleermuizen van Ishmul** (`design/stad/vleermuis/`, uit de Grok-clips in `bron/`) → `tools/vleermuis_knip.py`, daarna `gen-offline-manifest.py` (de map staat niet in de lijst van `gen-klein.py`, dus het spel laadt de grote versie)
- **Wapenrek** (`design/stad/wapenrek/`, uit de Grok-plaat in `bron/`) → `tools/wapenrek_knip.py`, daarna `gen-offline-manifest.py`
- **Deurgordijnen** (`design/stad/gordijn/`, uit de Grok-platen in `bron/`) → `tools/gordijn_knip.py`, daarna `gen-klein.py` en `gen-offline-manifest.py` (de gordijnmap staat niet in de lijst van `gen-klein.py`, dus het spel laadt de grote versie, net als bij de tonnen)
- **Dierenkooien** (`design/stad/kooi/`, uit de Grok-segmenten in `bron/` en het blad van `galerij.png`) → `tools/kooi_bak.py`, en het deurtje (`deur.png`) `tools/kooi_deur.py`, daarna `gen-offline-manifest.py`
- **Tonnen** (`design/stad/ton/`, uit de Grok-platen in `bron/`) → `tools/ton_kleur.py`, daarna `gen-offline-manifest.py`
- **Savanne-opstapjes** (`design/opstap/savanne_onder.png` uit de grondrand, `savanne_eind.png` uit de Grok-plaat in `bron/`) → `tools/savanne_opstap.py`, daarna `gen-offline-manifest.py`
- **De achterkant van het savannedorp** (`design/savanne/hutten/hut_rond_achter.png`, `hut_koepel_achter.png`, `design/savanne/wal/erfmuur.png`, uit de hutten en de achtermuur van The Raid) → `tools/hut_achter.py`, daarna `gen-offline-manifest.py`; een andere hutplaat vraagt nieuwe deurvakken in het script
- **Hangers aan de savannegebouwen** (`design/savanne/hangers/hanger_*.png`, verkleind uit de uitgeknipte Grok-platen in `bron/`, 518 px per Amir-hoogte) → `gen-offline-manifest.py`; een nieuw gebouw krijgt hangers met een regel in `HANGER.haken` (de plaat en twee ophangpunten)
- **Wachthuis en graanschuren** (`design/savanne/wachthuis/`, `design/savanne/graanschuur/`, uit de opnames in hun `bron/`) → `tools/wachthuis_bak.py`, dan `tools/rand_ontwit.py` op de nieuwe platen, daarna `gen-offline-manifest.py` (zie `notities/savanne-gebouwen.md`)
- **Hutten en putten van het savannedorp** (`design/savanne/hutten/`, `design/savanne/putten/`, ook na een nieuwe Grok-plaat op wit) → `tools/rand_ontwit.py` (haalt de witte franje en het ingesloten wit weg), daarna `gen-offline-manifest.py`
- **Savanne vegetatie** (`design/savanne/vegetatie/`, ook na een nieuwe Grok-plaat of windsheet op wit) → `tools/veg_ontwit.py` (de witte franje weg, en bij de dode bomen de gaten die het knippen in de lichte bast sloeg), daarna `gen-offline-manifest.py`. Witte randjes horen er nooit in, ook niet bij andere vegetatie
- **Kleigrond van de savanne** (`design/savanne/grond/`, uit de Ishmul-straat en de Grok-rand in `bron/rand.png`) → `tools/savanne_grond.py`, daarna `gen-offline-manifest.py`
- **Eindstukken van een terras van kleigrond** (`design/savanne/grond/kop/kop_B.png`, `kop_C.png`, uit de Grok-edits in `bron/`) → `tools/savanne_kopkant.py` (de maten die het print in `SG_KOP.maat`, de kruin plus 11), daarna `gen-offline-manifest.py`
- **De kap van de achtermuren van The Raid** (`design/savanne/wal/achtermuur_kap.png`, en de rechter muur in de nevel `achtermuur_ver.png`, uit de kap op `wal_heel.png`) → `tools/raid_kap.py`, daarna `gen-offline-manifest.py`
- **De dorpeling met de zak van The Raid** (`karakters/dorpeling1/raid/`, uit de Grok-clips in `bron/`) → `tools/dorpeling_raid_knip.py karakters/dorpeling1/raid/bron` (`--blad bestand` om na te kijken; een andere clip vraagt nieuwe `LUS`- en `ms`-waarden in `DRP.sets`), daarna `gen-offline-manifest.py`
- **De wacht van Kofara** (`karakters/stadswacht_kofara/`, WebP, indigo met rood) → `tools/wacht_kofara.py` na elke wijziging aan de wacht van Ishmul.
- **De stadswacht** (`karakters/stadswacht/`, de Dornische wacht, uit de Grok-clips `clip_grok_<id>_<naam>.mp4` in `bron/`) → `tools/stadswacht_dorne.py` (`--blad bestand` om na te kijken; het print de maten en naden voor `WACHT`, en schrijft `sw.json`), daarna `gen-offline-manifest.py`; testen met `node tools/stadswacht_test.js`
- **De vechtende stadswacht** (`karakters/stadswacht/vecht/`, uit `bron/vecht/`) → `tools/stadswacht_vecht.py` (`--blad bestand` om na te kijken), daarna `gen-offline-manifest.py`; testen met `node tools/stadswacht_vecht_test.js`
- **De caracal en de wacht met de ketting** (`enemies/caracal/`, `karakters/stadswacht/ketting/`, `design/stad/kettingpaal/`) → daarna `gen-offline-manifest.py`; testen met `node tools/caracal_test.js` (zie `notities/caracal.md`)
- **De waterdraagster van The Raid** (`karakters/waterdraagster/raid/`, uit de Grok-clips in `bron/`) → `tools/waterdraagster_knip.py` (`--blad bestand` om na te kijken; een andere clip vraagt nieuwe `LUS`-waarden en een nieuwe `WD.sets`), daarna `gen-offline-manifest.py`
- **Het kind met de vlinder** (`karakters/kind1/`, uit de Grok-clips in `bron/`) → `tools/kind_knip.py` (`--blad bestand` om na te kijken; een andere clip vraagt nieuwe `LUS`, `STOP`, `KIJK`, `START`, `SPRING`, `SPRING_WEG` en `DY`, en de maten die het print in `KIND`), daarna `gen-offline-manifest.py`
- **Het huis van het dorpshoofd van The Raid** (`design/savanne/hoofdhuis/hoofdhuis_<stand>.png` en `deurstuk_<stand>.png`, uit het huis in `bron/huis_knip.png` en de dubbele deur in `deur/deur_<stand>.png`) → `tools/hoofdhuis_bak.py`, daarna `gen-offline-manifest.py`
- **De put van The Raid** (`design/savanne/wal/put_bruin.png`, de loopput iets bruiner; de springdoek is de strakke luifel van Ishmul zelf, in het spel omgekleurd) → `tools/raid_doek.py`, daarna `gen-offline-manifest.py`
- **Rotsdecor** (`design/rotsdecor/`, losse rotsstukken uit de platen in `bron/`) → `tools/rotsdecor_knip.py`, daarna `gen-offline-manifest.py`
- **Stadsvoorgrond** (`design/stad/voorgrond/`, geknipt uit `design/stad/voetdecor.png`) → `tools/stad_voorgrond.py`, daarna `gen-offline-manifest.py`
- **De val van Mkuki** (`karakters/amir/mkuki_spel/beweging/neer/`) → `tools/neer_zones.py` (de zonekaarten, ook in `klein/`), daarna `gen-offline-manifest.py`; nakijken met `tools/outfittest.js --frames mkuki_spel/beweging/neer/neer_45.png`
- **De flinch van Amir** (`karakters/amir/flinch/bron/`) → `tools/flinch_bak.py`, dan de stokken, het amulet en de vacht (de hele rij commando's: `notities/flinch.md`), daarna `gen-offline-manifest.py`
- **Zonekaarten van Mkuki** (na `tools/mkuki_spel_zones.py` of `tools/neer_zones.py`, die de huid weer weghalen) → `tools/mkuki_huid_zone.py` (de huid als zevende zone, magenta, voor de huidtinten `HUID`), daarna `gen-offline-manifest.py`
- **De idle van Mkuki met speer** (`karakters/amir/mkuki_spel/idle/idle_sp/`, na een nieuwe bak) → `tools/mkuki_idle_voet.py` (de voorste voet heel, ook `klein/` en de zonekaarten), daarna `gen-offline-manifest.py`
- **Frames van Amir** die een stokspeler kan tonen (de stokken, de lage zwaai, `beweging/`, `idle/`): daarna `node tools/vacht_bak.js` (de maskers voor de outfits van de stoktribe in `karakters/amir_vacht/`), dan `gen-offline-manifest.py`
- **De stokken van Amir** (`karakters/amir/stokken/`, uit `bron/lijf/` en `bron/stok_grok.jpg`) → `tools/stok_bak.py` (zet de regels die het print in `STOK`: de canvasmaat en `slip`), daarna `gen-klein.py` en `gen-offline-manifest.py`; `gen-klein.py` schrijft ook andere kleine plaatjes opnieuw, zet die terug
- **Een donkere buitenrand om de stokframes** (na elke nieuwe of opnieuw gebakken stokset, ook de winkelstokken en Kovu) → `tools/stok_rand.py` (een zachte rand, alleen waar de rand licht is; een keer, op vers gebakken frames; een nieuwe set met een zachte rand gaat in `STANDAARD`), daarna `node tools/vacht_bak.js` en `gen-offline-manifest.py`
- **Tau, de leeuwenkop van de zonnestraal** (`karakters/amir/tau/`, uit de Grok-clip in `bron/`) → `tools/tau_leeuw.py`, daarna `gen-offline-manifest.py`; een ander aantal frames of een andere maat gaat in `TAU`
- **Oude speer** (`design/speer/oud/`, uit de gewone speer) → `tools/oude_speer.py`, daarna `gen-offline-manifest.py`
- **Ardhi-wapens** (`design/ardhi/`, `design/speer/ardhi/`, `bron/ar_<hoek>.png`, de winkelplaatjes) → `tools/ardhi_bak.py` (alleen de speer: `--speer`; daarna de ren-stand `bron/ar_ren.png` met `speerbeeld('ar', 38.5)` uit `tools/mkuki_klem_bak.py`), de stokken `tools/stok_variant.py --plaat design/ardhi/bron/stok_schoon.png --uit stokken_ardhi --rij 0` (kopieer de map naar `klein/karakters/amir/`), daarna `gen-offline-manifest.py`
- **De breek-animatie van de bijl naar Kovu** (`design/kovu/breek/`, voor later: Duka breekt de bijl op de toonbank; uit de Grok-clip `design/kovu/bron/breek_4a03acf7.mp4`) → `tools/kovu_breek.py` (de beelden, `breek.json` met de reeks op 24 fps, en de bronplaten `bijl_nieuw.png` en `kovu_lang.png`; `--preview` een mp4 op zand), daarna `gen-offline-manifest.py` als het spel hem laadt
- **De losse stokken bij het ontwapenen** (`design/stokken/los_<klauw|goud|ardhi|kovu>.png`, na een nieuwe winkelstok of een nieuwe Kovu-plaat) → `tools/stok_los.py`, daarna `gen-offline-manifest.py`; een nieuwe stokskin krijgt een regel in `SKINS` van `tools/stok_kovu_mix.py`
- **Kovu naast een andere stok** (`karakters/amir/stokken_kovu1/` en `stokken_kovu_<klauw|goud|ardhi>/`, de tandenknots kort2 uit `design/kovu/bron/kovu_kort2_plaat.png`, die `tools/kovu_plaat.py` maakt uit `kovu_lang_grok.png`; de oude plaat staat in `design/kovu/bron/oud/`) → `tools/kovu_frames.py` (alle vier de mappen, groot en klein, gelijkmatig geschaald zodat de schacht even dik is als de andere stokken; per set een maat die in het canvas past; `--sets`, `--alleen`, `--blad map`), daarna `gen-offline-manifest.py`
- **Rotsen met richels** (`design/savanne/rotsen/`, uit de Grok-platen in `bron/`) → `tools/rotsrichel_knip.py`, daarna `gen-offline-manifest.py`
- **Holle stam: kit en bastrand** (`design/regenwoud/holstam/kit/`, `rand.png`, uit de Grok-platen in `bron/`) → `tools/holstam_kit_knip.py`, daarna `gen-offline-manifest.py`
- **De vuurspuwer** (`karakters/amir/vuur/*.png`, na `tools/vuuramir/bak.py`) → `tools/vuuramir/scherp.py` voor de sets met een clip in `bron/clips/`, dan `tools/vuuramir/zones.py` (de zonekaarten voor zijn outfits; zonder kaart laadt hij niet) en `tools/vuuramir/amulet.py` (de plek van het amulet per beeld), daarna `gen-offline-manifest.py`
- **Pathfinder Spear** (`design/speer/pathfinder/`, uit de Grok-platen in `bron/`) → `tools/pathfinder_speer.py` (zet de regel die het print in `PATHFINDER`), daarna de Pathfinder in Amirs hand (`karakters/amir/mkuki_spel/bron/pf_<hoek>.png`) met `pathfinder()` uit `tools/mkuki_spel_los.py`, en `gen-offline-manifest.py`
- **De iconen van Marked Prey, Open Wound, Lashproof en Dagger Breaker** (`items/winkel/pfmerk.png`, `pfwond.png`, `pfzweep.png`, `dolkbreker.png`, tijdelijk: het vaantje aan een stokje, een bloeddruppel, een zweep met een rode streep en een speerpunt door een gebroken dolk) → `tools/pf_upgrade_iconen.py`, daarna `gen-offline-manifest.py`
- **Golden Opportunity**, de elite speer (`design/speer/gouden/jav.png` en `icoon.png`, en het zwaard `zwaard.png` en `zwaard_icoon.png`, en in Amirs hand `karakters/amir/mkuki_spel/bron/gs_<hoek>.png`, uit `bron/speer.png` en `bron/zwaard.png`) → `tools/gouden_speer.py`, daarna `gen-offline-manifest.py`
- **Shield Piercer** (`design/speer/piercer/jav.png` en de speer in Amirs hand, `karakters/amir/mkuki_spel/bron/sp_<hoek>.png`, uit `bron/speer.png`) → `tools/piercer_speer.py`, daarna `gen-offline-manifest.py`
- **De gids van The First Hunt** (`design/tutorial/gids/`, uit de Grok-clips in `bron/`, ook na een nieuwe opname van het spoor) → `tools/gids_speer.py` (alleen als de speer verandert), `tools/gids_bouw.py`, dan `tools/gids_glad.py` (anker op het zwaartepunt, de sprong gelijkmatig), dan `tools/gids_draai.py` (het omdraaien), dan `tools/gids_timing.py` (zijn eigen timing), dan `tools/gids_uiterlijk.py` (hoofd, licht, schoonmaken), daarna `gen-offline-manifest.py` Daarvoor, als laatste over de vellen, altijd `tools/gids_zonenbot.py`: die maakt er webp van in zijn eigen kleuren, anders is hij indigo met geel. Verandert alleen het beeld, dan eerst nog `tools/gids_anker_houden.py`.
- **De oefenpop van The Blind Strike** (`design/tutorial/oefenpop.png`, de kleren van een bandiet op een stok, uit `enemies/bandiet/idle/idle_00.png`) → `python3 tools/oefenpop_bak.py` (maakt ook de halve in `klein/`; `--blad pad.png` om na te kijken), daarna `gen-offline-manifest.py`
- **Portretjes van de vijanden in de lobby** (`design/vijanden/`, uit de sprites; ook voor een nieuwe soort in `MP_SOORTEN`) → `tools/vijand_iconen.py` (`--blad bestand` om na te kijken), daarna `gen-offline-manifest.py`
- **Nieuwe of vervangen frames van Amir** (`karakters/amir/`) → `python3 tools/gen-borst.py` (waar zijn borst zit per frame, `karakters/amir/borst.json`, voor de krachten van het amulet; `--kijk map` om na te kijken), daarna `gen-offline-manifest.py`.
- **De flinch van de bandiet** (`enemies/bandiet/bron/flinch/`) → `python3 tools/bandiet_flinch_bak.py` (alle vier de kleuren en `klein/`), daarna `sheet_bak.py` en `gen-offline-manifest.py`
- **Frames van de gewone bandiet** (`enemies/bandiet/<set>/`) → `tools/sheet_bak.py` (de vellen voor de proef met sprite sheets, groot en klein), daarna `gen-offline-manifest.py`
- **De grote spullen van Kivuli** (`items/kivuli/*_xl.png`, uit de Grok-vellen in `items/kivuli/bron/`, het rechtse ding) → `tools/kivuli_xl_knip.py` (`--blad bestand` om na te kijken), daarna `gen-offline-manifest.py`
- **De witte stad** (een stadsplaat die een level met `tint` omkleurt, en na een wijziging aan `TINT`) → `tools/tint_bak.py` (de witte versies in `tint_wit/` naast het origineel, groot en klein; een nieuwe plaat in de lijst van het script), daarna `decor_webp.py` en `gen-offline-manifest.py`
- **Decor van Ishmul** (de stad, de kleigrond, de winkelkamer: de mappen in `PLATEN` van het script) → `tools/decor_webp.py`, daarna `gen-offline-manifest.py`; zie "Decor als webp"
- **Jasusi** (`enemies/jasusi/`) → `gen-klein.py`, dan `tools/figuur_palet.py` (256 kleuren per frame, groot en klein), daarna `gen-offline-manifest.py`. Let op: `gen-klein.py` schrijft alle families opnieuw; zet terug wat niet van jou is (`git restore klein`, je eigen map erbuiten houden) voor je het manifest maakt
- **De dood van de gewone hyena** (`enemies/hyena/dood/`, uit de Grok-clip in `dood/bron/`) → `tools/hyena_dood_knip.py`, de kleine versie met `verwerk` uit `gen-klein.py` (alleen die map, het hele script schrijft andere kleine plaatjes opnieuw), het tuig erop (`enemies/hyena_tuig/dood/`) met `tools/hyena_tuig/dood_tuig.py`, daarna `gen-offline-manifest.py`; nakijken met `node tools/hyena_dood_test.js`
- **De dood van de schorpioen** (`enemies/schorpioen1/dood/`, uit de Grok-clip in `enemies/schorpioen1/bron/`) → `tools/schorpioen_dood_knip.py` (pip: opencv-python-headless, pillow; een andere maat of duur ook in `SCP_DOOD`), de kleine versie met `verwerk` uit `gen-klein.py` (alleen die map), daarna `gen-offline-manifest.py`; nakijken met `node tools/schorpioen_dood_test.js`
- **Tribe-logo's** → `tools/tribe_logos.py`
- **Winterversies** → `tools/sneeuw.py`, `sneeuw_bg.py`, `sneeuw_dorp.py`, `winter_art.py`

Geluid staat in `music/` (achtergrondnummers, aangemeld in `MUZIEK`) en `sounds/` (korte
geluiden); beide zitten in de offline-download, dus draai na een nieuw bestand
`tools/gen-offline-manifest.py` opnieuw.


## Assets

Sprites toegevoegd, vervangen of weggehaald? Draai daarna, in deze volgorde:

```
python3 tools/gen-klein.py
python3 tools/tint_bak.py              alleen bij een plaat van de witte stad
python3 tools/decor_webp.py            alleen bij decor van Ishmul (doet niets als er niets veranderd is)
python3 tools/figuur_palet.py          alleen bij Jasusi
python3 tools/gen-offline-manifest.py
```

Het eerste script print de lijst die in `KLEIN_FAM` hoort te staan. Loopt die niet
gelijk, dan laadt een telefoon stilletjes de grote versie. Het tweede werkt de lijst
bij die de downloadknop afwerkt; sla je dat over, dan mist de offline-download
bestanden.

## De offline-download in rondes

`precacheAll` in `sw.js` haalt de lijst niet in een keer binnen maar in rondes van `PRECACHE_RONDE` (60 s): daarna
pakt hij geen nieuwe bestanden meer en meldt `precache-pauze`, en het spel stuurt meteen een nieuwe opdracht. Een ronde
slaat over wat er al in de cache staat (een keer `cache.keys()`, geen `cache.match` per bestand). Aanleiding (13-12-2026):
op een Chromebook bleef de balk steeds rond 7930 van de 20885 bestanden staan. Chrome zet een service worker stil
als een opdracht langer dan ongeveer vijf minuten duurt, en dan kwam er nooit een klaarbericht. Verder: een bestand
mag met het bewaren hooguit `BESTAND_GEDULD` (60 s) duren, en twee rondes tegelijk kan niet (`precacheBezig`). In het spel
houdt een waakhond (`WAAK_STIL`, 90 s) de download in de gaten: hoort hij zo lang niets, dan stuurt hij de opdracht
opnieuw. Bij een volle opslag komt er geen volgende ronde maar meteen het klaarbericht met de melding. Bij de klik zet het spel de balk
meteen op wat er al staat (niet op nul), en elke ronde meldt meteen een eerste stand; de bestandslijst (3 MB) onthoudt
de service worker `LIJST_VERS` (5 min, `lijstKlad`), zodat niet elke ronde hem opnieuw ophaalt en inleest. Zonder dat
leek de download op een Chromebook na F5 een tijd niet te beginnen. Wat in een ronde mislukt (ook afgebroken na `BESTAND_GEDULD`)
onthoudt de service worker in `mislukt`, en de volgende rondes van dezelfde download (het spel stuurt `vervolg: true`
na een pauze en vanuit de waakhond) slaan het over: eerst begon elke ronde weer met dezelfde trage bestanden en bleef de
balk rond 20100 van de 20885 staan. Zijn de andere bestanden gedaan, dan volgt het klaarbericht met wat ontbreekt; een
nieuwe klik (Probeer opnieuw) begint met een lege `mislukt` en probeert die bestanden weer.

## Zonder de testlevels (deel 'spel')

Het Test Lab is alleen voor de designer, dus **Download for offline** slaat voor ieder ander over wat alleen in testlevels
en de vrije sandbox zit: het spel stuurt `deel: 'spel'` mee (`bericht` in `index.html`), de designer geen deel (alles).
De mappen staan in `ALLEEN_TEST` in `tools/gen-offline-manifest.py` en komen als `alleenTest` in `offline-assets.json`;
`voorDeel` in `sw.js` laat ze weg, met hun versie in `klein/`. Op 29-12-2026: van 1702 naar 1342 MB (scherp) en van 1183
naar 925 MB (licht). `design/regenwoud/` hoort er niet bij: The First Hunt heeft een holle stam uit die map.

**Komt zo'n vijand in een gewoon level, Survival of Co-op, haal zijn map dan uit `ALLEEN_TEST`** en draai het script;
anders ontbreekt hij offline. Bij elke map staat het patroon waarmee een level hem gebruikt: `tools/docscheck.py` geeft een
FOUT als dat patroon in een gewoon level staat. Een vijand die code laat opkomen (de rondes van Survival) ziet die
controle niet, dus denk er daar zelf aan. `node tools/offline_test.js` loopt alle gewone levels langs en telt de lijst per rol.

## De arena-set van de offline-download

`offline-assets.json` heeft naast de hele lijst (`assets`) een deel `delen.arena` en een lijst
`soorten`: de basis van de Arena modus van de sandbox en per soort uit `SB_ARENA_SOORTEN` zijn
frames, voor de knop **Arena mode only** onder Settings, Game (alleen de designer) (`#offarena`). Het spel leest
uit `localStorage` (`amir.arenaCfg`) welke soorten in de arena aan staan (`arenaSoorten`) en geeft
de service worker `deel: 'arena'` plus die `soorten` mee; die telt en downloadt dan de basis plus
die soorten (`voorDeel` in `sw.js`), en rekent de bytes uit met `groottes` (de grootte per bestand,
in de volgorde van `assets`). Staat er nog niets aan, dan alle soorten. De basis staat in
`ARENA_MAPPEN` in `tools/gen-offline-manifest.py` (en wat er binnen die mappen toch niet meegaat
in `ARENA_NIET`): Amir, het decor van de arena van de koning, wat de knoppen in de wizard kunnen
oproepen (bloed, doornbos, water, kalebassen, de abilities), wat het spel bij het opstarten altijd
laadt (het gif van de slangen, de dolk, de json en de mp3 van de vijanden), alle geluiden en alle
muziek; de soorten in `ARENA_SOORTEN` (de bandiet met elite en Duinwacht, de kooiman met zijn
vogel, de fosfor met de frames van de zandslang). De kleine set volgt vanzelf (zelfde regel als
`voorSet`). Vraagt het spel iets altijd groot, ook met de kleine set (het voorbeeld in de lobby, de mik-rig:
`AMIR_GROOT`), dan hoort het in `GROOT_OOK`; anders ontbreekt het offline op een Chromebook. Daarvoor laadt de arena-modus zijn soorten pas bij Start en bij een spawn
(`sbArenaLaad`, `SB_ARENA_LAAD`), niet meer allemaal bij het openen van de sandbox zoals de vrije
sandbox dat doet. Wat het menu voor het gekozen levelkaartje alvast laadt (`laadLevel` in
`setLevel`, bij het opstarten de nieuwste test) hoort niet bij de basis: offline ontbreekt dat
zonder gevolgen, het level wordt niet gespeeld.

Na een wijziging aan die lijst, aan de arena of aan wat de sandbox laadt: `node tools/arena-assets.js`
(zie `notities/tools.md`). Die speelt de arena in Chromium met alle soorten aan en meldt FOUT op elk
bestand dat het spel opvraagt en niet in de set staat, voor de grote en de kleine spriteset apart.

Twee dingen die daarbij aan het licht kwamen: `items/` (de drinkkalebas) en
`ravijn/assets/` zaten helemaal niet in de lijst, en de json van de schildbandiet (`lagen.json`,
`executie.json`) ging in `sw.js` als "het spel zelf" naar de shellcache terwijl de downloadknop hem
in de assetcache zette, zodat de schildman offline niet laadde. Json onder de assetmappen is nu een
asset (`isAsset`), met een terugval op de andere caches voor wie hem nog in de shellcache heeft.

Een plaatje hoort alleen in de kleine set als het op een telefoon nog steeds groter
is dan het stukje scherm waar het terechtkomt. De afweging per familie staat in
`DOELEN` in `tools/gen-klein.py` en in de README. Een doel dat ook op de helft nog
ruim te groot kan daar een eigen factor krijgen (nu heeft geen enkel doel er een); zo'n
familie hoort dan ook in `KLEIN_BRON` in de HTML, zodat `bronW` en `bronH` met de
juiste factor terugrekenen (het script print die lijst ook).

De bodem en het dek van het veld `sneeuw` komen uit `tools/sneeuwdek.py`
(`grondrand_rots.png` en `sneeuwlaag_25..100.png`). Die staan met opzet niet in de kleine
set: `grondrand.png` staat daar ook niet in, en een dek dat anders geschaald wordt dan de
bodem eronder gaat schuiven.

De run van de baviaan komt uit `tools/baviaan_run_fix.py`: de aangeleverde frames staan ongewijzigd in
`enemies/baviaan/bron/run/`, het script plakt de kapotte handen en voeten dicht met stukken uit andere
frames en schrijft de speelversie naar `enemies/baviaan/run/`. Een map `bron/` gaat niet mee in de
offline-download, want het spel laadt hem nooit.

### Decor als webp

Het decor van Ishmul laadt het spel als `.webp`; de `.png` ernaast is de bron en komt niet in de offline-lijst. Alle knip- en
bakscripts schrijven gewoon hun png, daarna maakt `tools/decor_webp.py` de webp (kwaliteit 92, alfa verliesvrij), ook van de
witte versies (`tint_wit/`, `tint_wit_savanne/`, `tint_wit_stof/`) en van de kleine set. Alleen wat veranderd is wordt opnieuw
gemaakt: `tools/decor_webp.json` onthoudt per plaat de hash van de png waar de webp uit komt. Op hash en niet op datum, want git
bewaart geen datums.

- **De controle**: `python3 tools/decor_webp.py --check` meldt elke png die nieuwer is dan zijn webp. `docscheck.py` doet dat ook
  (FOUT, dus ook bij een pull request) en `gen-offline-manifest.py` waarschuwt.
- **In de code** schrijf je `.webp` in het pad. `tintPad` zoekt de witte versie altijd als webp, ook van `grondrand.png` en
  `stofwolk.png`, die zelf png blijven (het menu en alle andere levels gebruiken ze). `rooktest.js` en `ishmul_meet.js` melden
  FOUT als het spel toch de png vraagt.
- **Een nieuwe plaat** in een van de mappen doet vanzelf mee. Een plaat in een andere map: een regel in `PLATEN`.
- **Niet als webp**: de figuren en alles wat uit losse frames bestaat (fakkels, deuren). Uitpakken duurt 3 tot 4 keer zo lang,
  en een animatie pakt steeds nieuwe frames uit, dus dat gaat haperen (`notities/besluiten.md`, 26-12-2026).
- Gemeten op 26-12-2026: 154,7 MB png werd 29,2 MB webp (314 platen, met de witte en de kleine versies).

`design/grot/rots_vulling.png` (het steen boven een plafondlijn) komt uit `tools/rots_vulling.py`:
dat knipt het massieve deel uit `plafond_strook.png`, haalt het licht-donkerverloop eruit en
maakt de boven- en onderrand op elkaar aansluitend. Verandert de strook, draai het dan opnieuw.

De grotset in `design/grot/` hoort wel in de kleine set: die stukken zijn de grootste
bronnen van het spel en worden tot een tiende getekend. Dat mag hier omdat de tekencode
met de maten uit `grot.json` rekent en elk stuk naar die maat rekt; de ankerpunten
schuiven dus niet mee met de bronmaat. `grot.json` zelf blijft buiten de kleine set,
want `gen-klein.py` pakt alleen png's.

Geluid staat in `music/` en `sounds/`. De achtergrondnummers staan in `music/` en worden
aangemeld in `MUZIEK`; korte geluiden van personages en dieren horen in `sounds/`. Zo staan
`ahhit.mp3`, `amirpijn1..5.mp3`, `stopit.mp3`, `comeonthen.mp3` en `igotyourafiki.mp3`, de kreten van Amir, bij de hyenageluiden en niet bij de
muziek. Beide mappen zitten in de offline-download, dus draai na een nieuw bestand
`tools/gen-offline-manifest.py` opnieuw.

Het speerteken heeft maar twee soorten eigen plaatjes, en die komen uit `tools/speerteken.py`:
het doek in drie kleuren (`design/botten/speerteken/doek_zwart`, `doek_vaal`, `doek_rood`), omgekleurd
op helderheid uit het blauwe doek van het skelet, en `riem.png`, de rode omwikkeling onder Amir zijn
speerpunt in `amirspear.png`, bruin gemaakt. Zo blijft het in de stijl van de rest. Teken er niets met
de hand bij; zoek een stuk uit een bestaande sprite en kleur dat om.

De slangen komen uit `tools/slang_kleur.py`: dat kleurt `enemies/slang1/` om naar de
zandslang in `enemies/slang1_zand/`, `enemies/slang2/` naar de zwarte in `enemies/slang2_roet/`,
en `enemies/slang1/` ook naar de knockslang in `enemies/slang1_knock/` (jade lijf, violette zadels) en de Mfezi in `enemies/slang1_mfezi/` (amber, donkerbruine zadels).
Die laatste set krijgt er een eigen `venom.png` bij: de zwarte druppel van `slang2/` omgekleurd naar
jade met een violette kern, zodat de knockslang jade/violet spuugt. Het spel tekent alleen die
omgekleurde mappen (`SNAKE_DIRS`); de originelen blijven staan als bron, en de `venom.png` van de
zwarte komt nog steeds uit `slang2/`. Verandert er een frame, draai het script dan opnieuw. Ze staan
niet in de kleine set.

De elite-garde komt uit `tools/bandiet_elite_kleur.js`: dat kleurt alle reeksen van
`enemies/bandiet/` om naar `enemies/bandiet_elite/`, zwart met een goud accent (een
gradient-map legt de lichte, weinig verzadigde glans van het staal en de gespen op een
goudladder en al het andere op houtskool; de donkere contour blijft zwart). Het spel
tekent die map op de elite-vlag (zie "de bandiet"). Verandert een bronframe, draai het
script dan opnieuw, en daarna `gen-klein.py` en `gen-offline-manifest.py`. De elite-set
staat wel in de kleine set (zoals de gewone bandiet).

De losse kooi-plaat van de kooiman (de duw-lus) komt uit `tools/kooi_kleur.py`: de aangeleverde
bron `enemies/kooiman/bron/kooi/kooi.png` heeft grijze spaken maar een massief gele vulling; het
script haalt het geel eruit en maakt er het interieur uit `sprites.json` van (`cage_interior`, dark
32,32,38 op ~50% alpha), zodat de kooi grijs is met wat doorzichtigheid tussen de spaken, net als de
ingebakken kooien van de man. Het schrijft `enemies/kooiman/kooi/kooi.png`. Verandert de bron, draai
het opnieuw, en daarna `gen-klein.py` en `gen-offline-manifest.py`. De plaat staat wel in de kleine
set; de bron in `bron/` niet.

Winterversies komen uit `tools/sneeuw.py` (rotsen en klimstukken), `sneeuw_bg.py`
(achtergrondpanelen), `sneeuw_dorp.py` (hutten, boom, struik) en `winter_art.py`
(dieren, grond, gras). Verandert een origineel, draai het bijbehorende script dan
opnieuw.
