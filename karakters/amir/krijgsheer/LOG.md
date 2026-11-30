# Krijgsheer (War Veteran skin, stok-Amir), nachtrun 30-11-2026

Opdracht Tom (03:39): sluipen, rennen, stapslag, slag 2 en de rol aankleden in design B Krijgsheer, met groene
stokken (de Kovu's plaatst hij zelf), omkleurbaar, niet makkelijk genoegen nemen. Alle 5 sets af, twijfels markeren.
Branch `claude/krijgsheer`, geen PR, niets live.

## Ontwerp
- B Krijgsheer, Grok-post `d17d7821-24bd-435c-91a2-5cc89cf132fd` (volle resolutie, groene stokken).
  Natuurlijke kleuren zonder stokken: `bron/ref_natuur.png`.
- Hulpkleuren-referentie: Grok-post `4994c273-0ff7-41a2-ba3b-62bd28070e0e`, `bron/ref_hulp.png`.
  Zones: broek blauw #2050FF, schort geel #FFE000, ijzer (schouderstuk, armkappen, riem) cyaan #00E0E0,
  leer (borstriem, banden) rood #E01010, vacht oranje #FF7A00, ivoor (hoorns, tandenketting) groen #00B050,
  oorlogsverf wit. Huid, gezicht, handen en voeten blijven zoals ze zijn.

## Werkwijze (tools/krijgsheer/)
- `paar.py bouw`: het frame groot rechts (1650x1100 magenta), de kostuumreferentie klein linksboven.
  `paar.py terug`: grootste figuur rechts keyen, schaal 0,94-1,09 en schuif +-14 px zoeken op IoU met het origineel.
- `plak.py`, `verwerk.sh`: een zoom van het rechterdeel (x 575-1728) op volle hoogte, terug op het eigen canvas.
- `vgl.py`: vergelijkplaat origineel / nieuw / omtrek. `raster.py`: 2x2-raster (proef, niet gebruikt, zie lessen).
- Prompt (Grok localStorage `kh_base`, `kh_pose_sl`): zie `prompts.md`.

## Lessen
- Een 2x2-raster met de staande ontwerpreferentie gaf bij sluipen een rechtop staande figuur: de referentiepose
  wint. Per frame los, met als referentie een al aangekleed SLUIPframe (`bron/ref_sluip.png`, sluipen_10), gaf de
  goede diepe hurk. Les: de referentie linksboven in dezelfde houding als de set.
- "DEEP low crouch: knees deeply bent, thighs almost horizontal" erbij hield de hurk laag.
- Grok laadt vanaf ~04:00 traag (20-40 s per pagina, soms bevroren tab). Na het versturen niet in hetzelfde script
  wachten op de post-url (time-out van 45 s): versturen, dan apart wachten en de tab-url lezen.

## Stand
- Sluipen: 00-21 af (IoU 0,67-0,84), 22-27 nog te doen. Posts: `bron/grok_posts.txt`.
- Nog te doen: sluipen 22-27, rennen (12), stapslag (28), slag 2 (27), rol (28), zonekaarten, Animeer tool.

## Stapslag (30-11, middag)
- Af: 28 frames, `hulp/stapslag/`, `kleur/stapslag/`, `zones/stapslag/`, `rapport/stapslag_krijgsheer.gif`. IoU 0,68-0,82.
- Referentie linksboven: de hulpkleuren-referentie (staand), NIET een aangekleed stapslagframe. Met ss00 als
  referentie (dezelfde gevechtshouding) nam Grok de benen van de referentie over (stap 03 en 04 werden een vaste
  stand, IoU 0,61). Les: lijkt de referentie te veel op het frame, dan kopieert Grok de referentie.
- Pose-teksten per fase (localStorage op grok.com, ook in `tools/krijgsheer/prompts.md`): `kh_pose_ss` (00-03, stand),
  `kh_pose_ssa` (04-08, voeten bij elkaar), `kh_pose_ssb` (09-16, stap), `kh_pose_ssc` (17-21, arm omhoog),
  `kh_pose_ssd` (22-27, rug naar de kijker). In ssa/ssb staat de dekking van de armen uitgeschreven (anders liet
  Grok de achterste arm zakken) en "BOTH green horns".
- Grok werd rond 12:00 traag: de pagina laadt in 20-60 s en de file-input komt pas daarna; `find` tot hij er is.
